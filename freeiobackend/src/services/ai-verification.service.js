import { pool } from '../config/db.js';
import aiService from './ai.service.js';

/**
 * AI Verification Service
 * Feature 4: AI-Powered Fraud Detection
 * 
 * Detects fake profiles, suspicious projects, and duplicate accounts
 * using AI analysis and pattern matching.
 */

class AIVerificationService {
  /**
   * Verify a user profile for potential fraud
   * @param {string} userId - UUID of the user
   * @returns {Promise<Object>} Verification results
   */
  async verifyProfile(userId) {
    try {
      // Get profile data
      const profile = await this.getProfileData(userId);
      
      if (!profile) {
        throw new Error('Profile not found');
      }

      // Check for duplicates
      const duplicates = await this.checkDuplicates(userId, profile);

      // AI analysis for suspicious patterns
      const aiAnalysis = await this.analyzeProfile(profile);

      // Combine results
      const confidence = this.calculateConfidence(aiAnalysis, duplicates);
      const isSuspicious = confidence > parseFloat(process.env.AI_VERIFICATION_THRESHOLD || 0.7);

      // Create alert if suspicious
      if (isSuspicious) {
        await this.createVerificationAlert(
          'profile',
          userId,
          confidence,
          {
            ai_findings: aiAnalysis.findings,
            duplicate_accounts: duplicates.count,
            risk_level: confidence > 0.9 ? 'high' : confidence > 0.7 ? 'medium' : 'low'
          }
        );
      }

      return {
        is_suspicious: isSuspicious,
        confidence: Math.round(confidence * 100) / 100,
        findings: aiAnalysis.findings,
        duplicate_count: duplicates.count,
        duplicate_details: duplicates.matches,
        recommendation: aiAnalysis.recommendation
      };
    } catch (error) {
      console.error('Error verifying profile:', error);
      throw error;
    }
  }

  /**
   * Verify a project posting for potential fraud
   * @param {string} projectId - UUID of the project
   * @returns {Promise<Object>} Verification results
   */
  async verifyProject(projectId) {
    try {
      // Get project data
      const project = await this.getProjectData(projectId);
      
      if (!project) {
        throw new Error('Project not found');
      }

      // AI analysis for suspicious projects
      const aiAnalysis = await this.analyzeProject(project);

      // Calculate confidence
      const confidence = aiAnalysis.confidence || 0.5;
      const isSuspicious = confidence > parseFloat(process.env.AI_VERIFICATION_THRESHOLD || 0.7);

      // Create alert if suspicious
      if (isSuspicious) {
        await this.createVerificationAlert(
          'project',
          projectId,
          confidence,
          {
            ai_findings: aiAnalysis.findings,
            red_flags: aiAnalysis.red_flags,
            risk_level: confidence > 0.9 ? 'high' : confidence > 0.7 ? 'medium' : 'low'
          }
        );
      }

      return {
        is_suspicious: isSuspicious,
        confidence: Math.round(confidence * 100) / 100,
        findings: aiAnalysis.findings,
        red_flags: aiAnalysis.red_flags,
        recommendation: aiAnalysis.recommendation
      };
    } catch (error) {
      console.error('Error verifying project:', error);
      throw error;
    }
  }

  /**
   * Get profile data for verification
   * @param {string} userId - UUID of the user
   * @returns {Promise<Object>} Profile data
   */
  async getProfileData(userId) {
    try {
      const query = `
        SELECT 
          a.user_id,
          a.email,
          a.first_name,
          a.last_name,
          a.phone_number,
          a.created_at as account_created_at,
          fp.title,
          fp.bio,
          fp.hourly_rate,
          fp.profile_picture,
          fp.location,
          fp.rating_value,
          fp.review_count,
          fp.created_at as profile_created_at,
          
          -- Skills
          ARRAY_AGG(DISTINCT s.skill_name) FILTER (WHERE s.skill_name IS NOT NULL) as skills,
          
          -- Completed projects count
          (SELECT COUNT(*)
           FROM proposals p
           JOIN projects pr ON p.project_id = pr.project_id
           WHERE p.freelancer_id = fp.user_id 
           AND pr.status = 'completed') as completed_projects,
          
          -- Total earnings
          COALESCE(
            (SELECT SUM(pr.budget_amount)
             FROM proposals p
             JOIN projects pr ON p.project_id = pr.project_id
             WHERE p.freelancer_id = fp.user_id 
             AND p.status = 'accepted'), 0
          ) as total_earnings

        FROM accounts a
        LEFT JOIN freelancer_profiles fp ON a.user_id = fp.user_id
        LEFT JOIN freelancer_skills fs ON fp.user_id = fs.user_id
        LEFT JOIN skills s ON fs.skill_id = s.skill_id
        WHERE a.user_id = $1
        GROUP BY a.user_id, a.email, a.first_name, a.last_name, a.phone_number, 
                 a.created_at, fp.title, fp.bio, fp.hourly_rate, fp.profile_picture,
                 fp.location, fp.rating_value, fp.review_count, fp.created_at, fp.user_id
      `;

      const result = await pool.query(query, [userId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching profile data:', error);
      throw error;
    }
  }

  /**
   * Get project data for verification
   * @param {string} projectId - UUID of the project
   * @returns {Promise<Object>} Project data
   */
  async getProjectData(projectId) {
    try {
      const query = `
        SELECT 
          p.project_id,
          p.title,
          p.description,
          p.budget_amount,
          p.budget_type,
          p.status,
          p.created_at,
          p.client_id,
          p.category,
          p.required_skills,
          
          -- Client info
          a.first_name as client_first_name,
          a.last_name as client_last_name,
          a.email as client_email,
          a.created_at as client_account_created_at,
          
          -- Client's previous projects count
          (SELECT COUNT(*)
           FROM projects pr2
           WHERE pr2.client_id = p.client_id) as client_project_count,
          
          -- Proposal count for this project
          (SELECT COUNT(*)
           FROM proposals prop
           WHERE prop.project_id = p.project_id) as proposal_count

        FROM projects p
        JOIN accounts a ON p.client_id = a.user_id
        WHERE p.project_id = $1
      `;

      const result = await pool.query(query, [projectId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching project data:', error);
      throw error;
    }
  }

  /**
   * Check for duplicate accounts
   * @param {string} userId - UUID of the user
   * @param {Object} profile - Profile data
   * @returns {Promise<Object>} Duplicate check results
   */
  async checkDuplicates(userId, profile) {
    try {
      // Check for similar names, emails, or phone numbers
      const query = `
        SELECT 
          a.user_id,
          a.email,
          a.first_name,
          a.last_name,
          a.phone_number,
          a.created_at,
          CASE
            WHEN a.email = $2 THEN 'email'
            WHEN a.phone_number = $3 THEN 'phone'
            WHEN SIMILARITY(a.first_name || ' ' || a.last_name, $4 || ' ' || $5) > 0.8 THEN 'name'
            ELSE 'unknown'
          END as match_type
        FROM accounts a
        WHERE a.user_id != $1
        AND (
          a.email = $2
          OR a.phone_number = $3
          OR SIMILARITY(a.first_name || ' ' || a.last_name, $4 || ' ' || $5) > 0.8
        )
        LIMIT 10
      `;

      const result = await pool.query(query, [
        userId,
        profile.email,
        profile.phone_number || '',
        profile.first_name || '',
        profile.last_name || ''
      ]);

      return {
        count: result.rows.length,
        matches: result.rows
      };
    } catch (error) {
      // If similarity function not available, just check exact matches
      const simpleQuery = `
        SELECT 
          a.user_id,
          a.email,
          a.first_name,
          a.last_name,
          'exact' as match_type
        FROM accounts a
        WHERE a.user_id != $1
        AND (a.email = $2 OR a.phone_number = $3)
        LIMIT 10
      `;

      const result = await pool.query(simpleQuery, [
        userId,
        profile.email,
        profile.phone_number || ''
      ]);

      return {
        count: result.rows.length,
        matches: result.rows
      };
    }
  }

  /**
   * AI analysis of profile for suspicious patterns
   * @param {Object} profile - Profile data
   * @returns {Promise<Object>} AI analysis results
   */
  async analyzeProfile(profile) {
    try {
      const prompt = `Analyze this freelancer profile for potential fraud or fake account indicators. 

PROFILE DATA:
- Name: ${profile.first_name} ${profile.last_name}
- Title: ${profile.title || 'Not provided'}
- Bio: ${profile.bio || 'Not provided'}
- Skills: ${profile.skills?.join(', ') || 'None listed'}
- Hourly Rate: $${profile.hourly_rate || 0}
- Location: ${profile.location || 'Not provided'}
- Rating: ${profile.rating_value || 0}/5 (${profile.review_count || 0} reviews)
- Completed Projects: ${profile.completed_projects || 0}
- Total Earnings: $${profile.total_earnings || 0}
- Account Age: ${this.getAccountAge(profile.account_created_at)}

ANALYZE FOR:
1. Inconsistencies in information (e.g., high rate but no experience)
2. Generic or copied bio text
3. Suspicious patterns (e.g., too many skills, unrealistic claims)
4. New account with suspiciously high rating
5. Missing critical information
6. Unprofessional or spammy content

Respond with JSON:
{
  "confidence": 0.0 to 1.0,
  "findings": ["finding1", "finding2"],
  "red_flags": ["red_flag1", "red_flag2"],
  "recommendation": "approve" | "review" | "reject"
}`;

      const result = await aiService.generateJSON(prompt);

      return {
        confidence: result.confidence || 0.3,
        findings: result.findings || [],
        red_flags: result.red_flags || [],
        recommendation: result.recommendation || 'review'
      };
    } catch (error) {
      console.error('Error in AI profile analysis:', error);
      
      // Fallback to basic pattern matching
      return this.basicProfileCheck(profile);
    }
  }

  /**
   * AI analysis of project for suspicious patterns
   * @param {Object} project - Project data
   * @returns {Promise<Object>} AI analysis results
   */
  async analyzeProject(project) {
    try {
      const prompt = `Analyze this project posting for potential fraud or scam indicators.

PROJECT DATA:
- Title: ${project.title}
- Description: ${project.description}
- Budget: $${project.budget_amount} (${project.budget_type})
- Category: ${project.category || 'Not specified'}
- Required Skills: ${project.required_skills?.join(', ') || 'None listed'}
- Client: ${project.client_first_name} ${project.client_last_name}
- Client Account Age: ${this.getAccountAge(project.client_account_created_at)}
- Client's Total Projects: ${project.client_project_count}
- Proposals Received: ${project.proposal_count}

ANALYZE FOR:
1. Unrealistic budget (too high or suspiciously low)
2. Vague or generic description
3. Requests for personal information or off-platform communication
4. Promises of future work or "test" projects
5. Payment method red flags (wire transfer, gift cards, etc.)
6. Urgency pressures or "quick money" promises
7. New client with abnormally large project
8. Spam or malicious links

Respond with JSON:
{
  "confidence": 0.0 to 1.0,
  "findings": ["finding1", "finding2"],
  "red_flags": ["red_flag1", "red_flag2"],
  "recommendation": "approve" | "review" | "reject"
}`;

      const result = await aiService.generateJSON(prompt);

      return {
        confidence: result.confidence || 0.3,
        findings: result.findings || [],
        red_flags: result.red_flags || [],
        recommendation: result.recommendation || 'review'
      };
    } catch (error) {
      console.error('Error in AI project analysis:', error);
      
      // Fallback to basic pattern matching
      return this.basicProjectCheck(project);
    }
  }

  /**
   * Basic profile check (fallback)
   * @param {Object} profile - Profile data
   * @returns {Object} Basic check results
   */
  basicProfileCheck(profile) {
    const findings = [];
    const red_flags = [];
    let confidence = 0;

    // Check for missing information
    if (!profile.bio || profile.bio.length < 50) {
      findings.push('Very short or missing bio');
      confidence += 0.1;
    }

    // Check for skills
    if (!profile.skills || profile.skills.length === 0) {
      findings.push('No skills listed');
      confidence += 0.15;
    } else if (profile.skills.length > 30) {
      findings.push('Unusually high number of skills');
      red_flags.push('Too many skills (possible padding)');
      confidence += 0.2;
    }

    // Check for unrealistic rate vs experience
    const accountAgeDays = this.getAccountAgeDays(profile.account_created_at);
    if (profile.hourly_rate > 100 && profile.completed_projects === 0 && accountAgeDays < 30) {
      findings.push('High rate with no completed projects and new account');
      red_flags.push('Unrealistic pricing for experience level');
      confidence += 0.3;
    }

    // Check for suspicious rating
    if (profile.rating_value >= 4.9 && profile.review_count > 10 && profile.completed_projects < 5) {
      findings.push('Perfect rating but few completed projects');
      red_flags.push('Possible fake reviews');
      confidence += 0.25;
    }

    return {
      confidence: Math.min(confidence, 1.0),
      findings: findings.length > 0 ? findings : ['No obvious red flags found'],
      red_flags,
      recommendation: confidence > 0.7 ? 'review' : 'approve'
    };
  }

  /**
   * Basic project check (fallback)
   * @param {Object} project - Project data
   * @returns {Object} Basic check results
   */
  basicProjectCheck(project) {
    const findings = [];
    const red_flags = [];
    let confidence = 0;

    // Check for vague description
    if (!project.description || project.description.length < 100) {
      findings.push('Very short or vague description');
      confidence += 0.15;
    }

    // Check for suspicious keywords
    const suspiciousKeywords = ['wire transfer', 'gift card', 'western union', 'test project', 
                                'email me at', 'contact me at', 'whatsapp', 'telegram'];
    const descLower = (project.description || '').toLowerCase();
    
    suspiciousKeywords.forEach(keyword => {
      if (descLower.includes(keyword)) {
        findings.push(`Contains suspicious keyword: "${keyword}"`);
        red_flags.push('Off-platform communication request or payment red flag');
        confidence += 0.3;
      }
    });

    // Check for unrealistic budget
    if (project.budget_amount > 50000 && project.client_project_count <= 1) {
      findings.push('Very high budget for new client');
      red_flags.push('Unrealistic budget from new account');
      confidence += 0.25;
    }

    // Check for too low budget
    if (project.budget_amount < 10) {
      findings.push('Extremely low budget');
      confidence += 0.1;
    }

    return {
      confidence: Math.min(confidence, 1.0),
      findings: findings.length > 0 ? findings : ['No obvious red flags found'],
      red_flags,
      recommendation: confidence > 0.7 ? 'review' : 'approve'
    };
  }

  /**
   * Calculate overall confidence from AI and duplicate checks
   * @param {Object} aiAnalysis - AI analysis results
   * @param {Object} duplicates - Duplicate check results
   * @returns {number} Confidence score
   */
  calculateConfidence(aiAnalysis, duplicates) {
    const aiConfidence = aiAnalysis.confidence || 0;
    const duplicateBonus = Math.min(duplicates.count * 0.2, 0.4);
    
    return Math.min(aiConfidence + duplicateBonus, 1.0);
  }

  /**
   * Create verification alert in database
   * @param {string} type - Alert type ('profile' or 'project')
   * @param {string} targetId - UUID of the target
   * @param {number} confidence - Confidence score
   * @param {Object} details - Additional details
   */
  async createVerificationAlert(type, targetId, confidence, details) {
    try {
      const status = process.env.AI_VERIFICATION_AUTO_FLAG === 'true' ? 'flagged' : 'pending';
      
      const query = `
        INSERT INTO ai_verifications (
          verification_type,
          target_id,
          status,
          confidence_score,
          findings,
          created_at
        ) VALUES ($1, $2, $3, $4, $5, NOW())
        RETURNING verification_id
      `;

      const result = await pool.query(query, [
        type,
        targetId,
        status,
        confidence,
        JSON.stringify(details)
      ]);

      return result.rows[0];
    } catch (error) {
      console.error('Error creating verification alert:', error);
      throw error;
    }
  }

  /**
   * Get verification alerts
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Verification alerts
   */
  async getVerificationAlerts(options = {}) {
    try {
      const {
        type = null,
        status = 'pending',
        limit = 50,
        minConfidence = 0
      } = options;

      let query = `
        SELECT 
          v.*,
          CASE 
            WHEN v.verification_type = 'profile' THEN 
              (SELECT a.first_name || ' ' || a.last_name 
               FROM accounts a WHERE a.user_id = v.target_id)
            WHEN v.verification_type = 'project' THEN 
              (SELECT p.title FROM projects p WHERE p.project_id = v.target_id)
          END as target_name
        FROM ai_verifications v
        WHERE v.confidence_score >= $1
      `;

      const params = [minConfidence];

      if (type) {
        query += ` AND v.verification_type = $${params.length + 1}`;
        params.push(type);
      }

      if (status) {
        query += ` AND v.status = $${params.length + 1}`;
        params.push(status);
      }

      query += `
        ORDER BY v.confidence_score DESC, v.created_at DESC
        LIMIT $${params.length + 1}
      `;

      params.push(limit);

      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error getting verification alerts:', error);
      throw error;
    }
  }

  /**
   * Update verification alert status
   * @param {string} verificationId - UUID of the verification
   * @param {string} status - New status
   * @param {string} reviewedBy - UUID of the reviewer
   * @returns {Promise<Object>} Updated verification
   */
  async updateVerificationStatus(verificationId, status, reviewedBy) {
    try {
      const query = `
        UPDATE ai_verifications
        SET status = $1,
            reviewed_by = $2,
            reviewed_at = NOW()
        WHERE verification_id = $3
        RETURNING *
      `;

      const result = await pool.query(query, [status, reviewedBy, verificationId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error updating verification status:', error);
      throw error;
    }
  }

  /**
   * Get account age in human-readable format
   * @param {Date} createdAt - Account creation date
   * @returns {string} Account age
   */
  getAccountAge(createdAt) {
    if (!createdAt) return 'Unknown';
    
    const days = this.getAccountAgeDays(createdAt);
    
    if (days < 1) return 'Less than 1 day';
    if (days < 30) return `${Math.floor(days)} days`;
    if (days < 365) return `${Math.floor(days / 30)} months`;
    return `${Math.floor(days / 365)} years`;
  }

  /**
   * Get account age in days
   * @param {Date} createdAt - Account creation date
   * @returns {number} Days since account creation
   */
  getAccountAgeDays(createdAt) {
    if (!createdAt) return 0;
    const now = new Date();
    const created = new Date(createdAt);
    return (now - created) / (1000 * 60 * 60 * 24);
  }
}

export default new AIVerificationService();
