import aiService from './ai.service.js';
import { pool } from '../config/db.js';

class AIMatchmakingService {
  /**
   * Generate project suggestions for a freelancer
   */
  async generateMatches(freelancerId) {
    try {
      // 1. Get freelancer profile data
      const freelancer = await this.getFreelancerData(freelancerId);
      
      if (!freelancer) {
        throw new Error('Freelancer profile not found');
      }
      
      // 2. Get available projects
      const projects = await this.getAvailableProjects();
      
      if (projects.length === 0) {
        return [];
      }
      
      // 3. Use AI to analyze and score matches
      const matches = await this.scoreProjects(freelancer, projects);
      
      // 4. Store matches in database
      await this.saveMatches(freelancerId, matches);
      
      return matches;
    } catch (error) {
      console.error('Matchmaking error:', error);
      throw error;
    }
  }

  async getFreelancerData(freelancerId) {
    const result = await pool.query(`
      SELECT 
        fp.*,
        ARRAY_AGG(DISTINCT s.skill_name) FILTER (WHERE s.skill_name IS NOT NULL) as skills,
        fp.title as professional_title,
        fp.bio,
        fp.total_projects_completed,
        fp.success_rate,
        fp.rating
      FROM freelancer_profiles fp
      LEFT JOIN freelancer_skills s ON s.freelancer_id = fp.freelancer_id
      WHERE fp.freelancer_id = $1
      GROUP BY fp.profile_id
    `, [freelancerId]);

    return result.rows[0];
  }

  async getAvailableProjects() {
    const result = await pool.query(`
      SELECT 
        project_id,
        title,
        description,
        category,
        subcategory,
        skills_required,
        experience_level,
        budget_min,
        budget_max,
        project_duration
      FROM projects
      WHERE status = 'open'
      AND created_at > NOW() - INTERVAL '30 days'
      ORDER BY created_at DESC
      LIMIT 100
    `);

    return result.rows;
  }

  async scoreProjects(freelancer, projects) {
    const prompt = `
You are an AI matchmaking system for a freelancing platform. 
Analyze and score how well each project matches this freelancer's profile.

FREELANCER PROFILE:
- Skills: ${freelancer.skills?.join(', ') || 'None'}
- Title: ${freelancer.professional_title || 'No title'}
- Experience: ${freelancer.total_projects_completed || 0} completed projects
- Success Rate: ${freelancer.success_rate || 0}%
- Rating: ${freelancer.rating || 0}/5

PROJECTS TO ANALYZE:
${projects.slice(0, 20).map((p, i) => `
${i + 1}. "${p.title}"
   Category: ${p.category || 'Not specified'}
   Skills: ${p.skills_required?.join(', ') || 'None'}
   Experience: ${p.experience_level || 'Any'}
   Budget: $${p.budget_min || 0} - $${p.budget_max || 0}
`).join('\n')}

For each project, calculate:
1. Skill Match (0-1): How many required skills the freelancer has
2. Experience Match (0-1): Does experience level align
3. Category Fit (0-1): Is this their area of expertise
4. Overall Score (0-1): Weighted average

Return top ${Math.min(10, projects.length)} matches as a JSON array.
`;

    try {
      const matches = await aiService.generateJSON(prompt, {
        type: 'array',
        items: {
          project_id: 'string (uuid)',
          match_score: 'number (0-1)',
          skills_matched: 'array of strings',
          reasoning: 'string (brief explanation)'
        }
      });

      // Filter by minimum score threshold
      const minScore = parseFloat(process.env.AI_MATCHMAKING_MIN_SCORE || 0.6);
      const validMatches = matches
        .filter(m => m.match_score >= minScore)
        .slice(0, parseInt(process.env.AI_MATCHMAKING_MAX_RESULTS || 10));
      
      return validMatches.length > 0 ? validMatches : this.fallbackMatching(freelancer, projects);
    } catch (error) {
      console.error('AI scoring error:', error);
      // Fallback to simple keyword matching
      return this.fallbackMatching(freelancer, projects);
    }
  }

  fallbackMatching(freelancer, projects) {
    // Simple fallback if AI fails
    const matches = projects.map(project => {
      const freelancerSkills = new Set(
        (freelancer.skills || []).map(s => s.toLowerCase())
      );
      const projectSkills = project.skills_required || [];
      
      const matchedSkills = projectSkills.filter(skill => 
        freelancerSkills.has(skill.toLowerCase())
      );
      
      const score = projectSkills.length > 0 
        ? matchedSkills.length / projectSkills.length 
        : 0.3;
      
      return {
        project_id: project.project_id,
        match_score: Math.round(score * 100) / 100,
        skills_matched: matchedSkills,
        reasoning: `Matched ${matchedSkills.length}/${projectSkills.length} required skills`
      };
    });

    return matches
      .filter(m => m.match_score >= 0.3)
      .sort((a, b) => b.match_score - a.match_score)
      .slice(0, 10);
  }

  async saveMatches(freelancerId, matches) {
    for (const match of matches) {
      try {
        await pool.query(`
          INSERT INTO ai_project_matches 
          (freelancer_id, project_id, match_score, reasoning, skills_matched)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (freelancer_id, project_id) 
          DO UPDATE SET 
            match_score = EXCLUDED.match_score,
            reasoning = EXCLUDED.reasoning,
            skills_matched = EXCLUDED.skills_matched,
            created_at = CURRENT_TIMESTAMP
        `, [
          freelancerId,
          match.project_id,
          match.match_score,
          match.reasoning,
          match.skills_matched
        ]);
      } catch (error) {
        console.error('Error saving match:', error);
        // Continue with other matches
      }
    }
  }

  async getMatches(freelancerId, limit = 10) {
    const result = await pool.query(`
      SELECT 
        m.*,
        p.title,
        p.description,
        p.category,
        p.skills_required,
        p.budget_min,
        p.budget_max,
        p.experience_level,
        p.project_duration
      FROM ai_project_matches m
      JOIN projects p ON p.project_id = m.project_id
      WHERE m.freelancer_id = $1
      AND m.dismissed_at IS NULL
      AND p.status = 'open'
      ORDER BY m.match_score DESC, m.created_at DESC
      LIMIT $2
    `, [freelancerId, limit]);

    return result.rows;
  }

  async dismissMatch(freelancerId, projectId) {
    await pool.query(`
      UPDATE ai_project_matches 
      SET dismissed_at = CURRENT_TIMESTAMP
      WHERE freelancer_id = $1 AND project_id = $2
    `, [freelancerId, projectId]);
  }
}

export default new AIMatchmakingService();
