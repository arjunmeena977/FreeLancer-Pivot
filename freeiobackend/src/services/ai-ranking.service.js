import { pool } from '../config/db.js';

/**
 * AI Ranking Service
 * Feature 3: Skill-Based Ranking System
 * 
 * Algorithm-based scoring system that calculates freelancer rankings
 * based on performance metrics without AI calls.
 */

class AIRankingService {
  /**
   * Calculate and update ranking score for a freelancer
   * @param {string} freelancerId - UUID of the freelancer
   * @returns {Promise<Object>} Updated ranking scores
   */
  async calculateScore(freelancerId) {
    try {
      // Get freelancer metrics from database
      const metrics = await this.getFreelancerMetrics(freelancerId);
      
      if (!metrics) {
        throw new Error('Freelancer not found or no metrics available');
      }

      // Compute individual scores
      const scores = this.computeScores(metrics);

      // Save scores to database
      await this.saveScore(freelancerId, scores);

      return {
        success: true,
        freelancer_id: freelancerId,
        scores: scores,
        updated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error calculating ranking score:', error);
      throw error;
    }
  }

  /**
   * Get freelancer metrics from database
   * @param {string} freelancerId - UUID of the freelancer
   * @returns {Promise<Object>} Freelancer metrics
   */
  async getFreelancerMetrics(freelancerId) {
    try {
      const query = `
        SELECT 
          fp.user_id,
          fp.title,
          fp.hourly_rate,
          fp.rating_value,
          fp.review_count,
          
          -- Calculate success rate from completed projects
          COALESCE(
            (SELECT COUNT(*)::float / NULLIF(COUNT(*), 0)
             FROM proposals p
             JOIN projects pr ON p.project_id = pr.project_id
             WHERE p.freelancer_id = fp.user_id 
             AND pr.status = 'completed'
             AND p.status = 'accepted'), 0
          ) * 100 as success_rate,
          
          -- Total completed projects
          (SELECT COUNT(*)
           FROM proposals p
           JOIN projects pr ON p.project_id = pr.project_id
           WHERE p.freelancer_id = fp.user_id 
           AND pr.status = 'completed') as completed_projects,
          
          -- Total earnings (sum of accepted proposals)
          COALESCE(
            (SELECT SUM(pr.budget_amount)
             FROM proposals p
             JOIN projects pr ON p.project_id = pr.project_id
             WHERE p.freelancer_id = fp.user_id 
             AND p.status = 'accepted'
             AND pr.status IN ('completed', 'in_progress')), 0
          ) as total_earnings,
          
          -- Average response time (in hours)
          COALESCE(
            (SELECT AVG(EXTRACT(EPOCH FROM (p.created_at - pr.created_at)) / 3600)
             FROM proposals p
             JOIN projects pr ON p.project_id = pr.project_id
             WHERE p.freelancer_id = fp.user_id
             AND p.created_at > pr.created_at), 24
          ) as avg_response_time,
          
          -- Skills count
          (SELECT COUNT(*)
           FROM freelancer_skills fs
           WHERE fs.user_id = fp.user_id) as skills_count,
          
          -- Account age (in days)
          EXTRACT(EPOCH FROM (NOW() - a.created_at)) / 86400 as account_age_days,
          
          -- Last active (days ago)
          EXTRACT(EPOCH FROM (NOW() - COALESCE(fp.updated_at, fp.created_at))) / 86400 as days_since_active,
          
          -- Proposal acceptance rate
          COALESCE(
            (SELECT COUNT(*)::float / NULLIF(COUNT(*), 0)
             FROM proposals p
             WHERE p.freelancer_id = fp.user_id 
             AND p.status = 'accepted'), 0
          ) * 100 as proposal_acceptance_rate

        FROM freelancer_profiles fp
        JOIN accounts a ON fp.user_id = a.user_id
        WHERE fp.user_id = $1
      `;

      const result = await pool.query(query, [freelancerId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching freelancer metrics:', error);
      throw error;
    }
  }

  /**
   * Compute ranking scores based on metrics
   * @param {Object} metrics - Freelancer metrics
   * @returns {Object} Computed scores
   */
  computeScores(metrics) {
    // Quality Score (0-100)
    // Based on: rating, review count, completed projects
    const qualityScore = this.calculateQualityScore(
      metrics.rating_value || 0,
      metrics.review_count || 0,
      metrics.completed_projects || 0
    );

    // Reliability Score (0-100)
    // Based on: success rate, proposal acceptance rate, account age
    const reliabilityScore = this.calculateReliabilityScore(
      metrics.success_rate || 0,
      metrics.proposal_acceptance_rate || 0,
      metrics.account_age_days || 0
    );

    // Responsiveness Score (0-100)
    // Based on: response time, days since active
    const responsivenessScore = this.calculateResponsivenessScore(
      metrics.avg_response_time || 24,
      metrics.days_since_active || 0
    );

    // Skills Score (0-100)
    // Based on: number of skills, completed projects in category
    const skillsScore = this.calculateSkillsScore(
      metrics.skills_count || 0,
      metrics.completed_projects || 0
    );

    // Experience Score (0-100)
    // Based on: completed projects, total earnings, account age
    const experienceScore = this.calculateExperienceScore(
      metrics.completed_projects || 0,
      metrics.total_earnings || 0,
      metrics.account_age_days || 0
    );

    // Overall Score (weighted average)
    const overallScore = (
      qualityScore * 0.30 +
      reliabilityScore * 0.25 +
      responsivenessScore * 0.15 +
      skillsScore * 0.15 +
      experienceScore * 0.15
    );

    return {
      overall_score: Math.round(overallScore * 10) / 10,
      quality_score: Math.round(qualityScore * 10) / 10,
      reliability_score: Math.round(reliabilityScore * 10) / 10,
      responsiveness_score: Math.round(responsivenessScore * 10) / 10,
      skills_score: Math.round(skillsScore * 10) / 10,
      experience_score: Math.round(experienceScore * 10) / 10,
      completed_projects: metrics.completed_projects || 0,
      success_rate: Math.round((metrics.success_rate || 0) * 10) / 10,
      avg_rating: Math.round((metrics.rating_value || 0) * 10) / 10,
      total_earnings: metrics.total_earnings || 0
    };
  }

  /**
   * Calculate quality score
   */
  calculateQualityScore(rating, reviewCount, completedProjects) {
    // Normalize rating to 0-100 (rating is typically 0-5)
    const ratingScore = (rating / 5) * 100;
    
    // Review count bonus (diminishing returns)
    const reviewBonus = Math.min(reviewCount / 2, 15);
    
    // Completed projects bonus (capped at 10)
    const projectBonus = Math.min(completedProjects * 2, 10);
    
    return Math.min(ratingScore + reviewBonus + projectBonus, 100);
  }

  /**
   * Calculate reliability score
   */
  calculateReliabilityScore(successRate, acceptanceRate, accountAgeDays) {
    // Success rate is already 0-100
    const successScore = successRate * 0.6;
    
    // Acceptance rate contribution
    const acceptanceScore = acceptanceRate * 0.3;
    
    // Account age bonus (mature accounts more reliable)
    const ageBonus = Math.min(accountAgeDays / 365 * 10, 10);
    
    return Math.min(successScore + acceptanceScore + ageBonus, 100);
  }

  /**
   * Calculate responsiveness score
   */
  calculateResponsivenessScore(avgResponseTime, daysSinceActive) {
    // Response time score (fast responses = higher score)
    // Ideal: < 1 hour = 50 points, < 3 hours = 40 points, < 24 hours = 30 points
    let responseScore = 50;
    if (avgResponseTime > 1) responseScore = 40;
    if (avgResponseTime > 3) responseScore = 30;
    if (avgResponseTime > 24) responseScore = 20;
    if (avgResponseTime > 72) responseScore = 10;
    
    // Activity score (recently active = higher score)
    let activityScore = 50;
    if (daysSinceActive > 1) activityScore = 40;
    if (daysSinceActive > 7) activityScore = 30;
    if (daysSinceActive > 30) activityScore = 20;
    if (daysSinceActive > 90) activityScore = 10;
    
    return responseScore + activityScore;
  }

  /**
   * Calculate skills score
   */
  calculateSkillsScore(skillsCount, completedProjects) {
    // Skills count (more skills = higher score, but with diminishing returns)
    const skillsScore = Math.min(skillsCount * 8, 60);
    
    // Projects validate skills
    const projectsScore = Math.min(completedProjects * 3, 40);
    
    return skillsScore + projectsScore;
  }

  /**
   * Calculate experience score
   */
  calculateExperienceScore(completedProjects, totalEarnings, accountAgeDays) {
    // Projects experience
    const projectsScore = Math.min(completedProjects * 2.5, 40);
    
    // Earnings score (log scale for fairness)
    const earningsScore = Math.min(Math.log10(Math.max(totalEarnings, 1)) * 5, 30);
    
    // Account age score
    const ageScore = Math.min(accountAgeDays / 365 * 30, 30);
    
    return projectsScore + earningsScore + ageScore;
  }

  /**
   * Save ranking scores to database
   * @param {string} freelancerId - UUID of the freelancer
   * @param {Object} scores - Computed scores
   */
  async saveScore(freelancerId, scores) {
    try {
      const query = `
        INSERT INTO freelancer_ranking_scores (
          freelancer_id,
          overall_score,
          quality_score,
          reliability_score,
          responsiveness_score,
          skills_score,
          experience_score,
          completed_projects,
          success_rate,
          avg_rating,
          total_earnings,
          updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
        ON CONFLICT (freelancer_id) 
        DO UPDATE SET
          overall_score = EXCLUDED.overall_score,
          quality_score = EXCLUDED.quality_score,
          reliability_score = EXCLUDED.reliability_score,
          responsiveness_score = EXCLUDED.responsiveness_score,
          skills_score = EXCLUDED.skills_score,
          experience_score = EXCLUDED.experience_score,
          completed_projects = EXCLUDED.completed_projects,
          success_rate = EXCLUDED.success_rate,
          avg_rating = EXCLUDED.avg_rating,
          total_earnings = EXCLUDED.total_earnings,
          updated_at = NOW()
      `;

      await pool.query(query, [
        freelancerId,
        scores.overall_score,
        scores.quality_score,
        scores.reliability_score,
        scores.responsiveness_score,
        scores.skills_score,
        scores.experience_score,
        scores.completed_projects,
        scores.success_rate,
        scores.avg_rating,
        scores.total_earnings
      ]);
    } catch (error) {
      console.error('Error saving ranking scores:', error);
      throw error;
    }
  }

  /**
   * Get ranked freelancers by category or overall
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Ranked freelancers
   */
  async getRankedFreelancers(options = {}) {
    try {
      const {
        category = null,
        limit = 50,
        minScore = 0,
        sortBy = 'overall_score'
      } = options;

      let query = `
        SELECT 
          frs.*,
          fp.title,
          fp.hourly_rate,
          fp.profile_picture,
          a.first_name,
          a.last_name,
          ARRAY_AGG(DISTINCT s.skill_name) as skills
        FROM freelancer_ranking_scores frs
        JOIN freelancer_profiles fp ON frs.freelancer_id = fp.user_id
        JOIN accounts a ON frs.freelancer_id = a.user_id
        LEFT JOIN freelancer_skills fs ON frs.freelancer_id = fs.user_id
        LEFT JOIN skills s ON fs.skill_id = s.skill_id
        WHERE frs.overall_score >= $1
      `;

      const params = [minScore];

      if (category) {
        query += ` AND fp.category = $${params.length + 1}`;
        params.push(category);
      }

      query += `
        GROUP BY frs.freelancer_id, fp.title, fp.hourly_rate, fp.profile_picture,
                 a.first_name, a.last_name, frs.overall_score, frs.quality_score,
                 frs.reliability_score, frs.responsiveness_score, frs.skills_score,
                 frs.experience_score, frs.completed_projects, frs.success_rate,
                 frs.avg_rating, frs.total_earnings, frs.updated_at, frs.created_at
        ORDER BY frs.${sortBy} DESC
        LIMIT $${params.length + 1}
      `;

      params.push(limit);

      const result = await pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error('Error getting ranked freelancers:', error);
      throw error;
    }
  }

  /**
   * Get freelancer's ranking position
   * @param {string} freelancerId - UUID of the freelancer
   * @returns {Promise<Object>} Ranking position and percentile
   */
  async getFreelancerRank(freelancerId) {
    try {
      const query = `
        WITH ranked AS (
          SELECT 
            freelancer_id,
            overall_score,
            ROW_NUMBER() OVER (ORDER BY overall_score DESC) as rank,
            COUNT(*) OVER () as total_freelancers
          FROM freelancer_ranking_scores
        )
        SELECT 
          rank,
          total_freelancers,
          overall_score,
          ROUND((1 - (rank::float / total_freelancers)) * 100, 1) as percentile
        FROM ranked
        WHERE freelancer_id = $1
      `;

      const result = await pool.query(query, [freelancerId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error getting freelancer rank:', error);
      throw error;
    }
  }
}

export default new AIRankingService();
