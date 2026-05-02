import aiService from './ai.service.js';
import { pool } from '../config/db.js';

class AIProposalService {
  /**
   * Generate proposal template for a project
   */
  async generateProposal(freelancerId, projectId) {
    try {
      // Get freelancer and project data
      const freelancer = await this.getFreelancerData(freelancerId);
      const project = await this.getProjectData(projectId);
      
      if (!freelancer) {
        throw new Error('Freelancer profile not found');
      }
      
      if (!project) {
        throw new Error('Project not found');
      }
      
      // Generate proposal using AI
      const proposal = await this.createProposal(freelancer, project);
      
      return proposal;
    } catch (error) {
      console.error('Proposal generation error:', error);
      throw error;
    }
  }

  async getFreelancerData(freelancerId) {
    const result = await pool.query(`
      SELECT 
        fp.title,
        fp.bio,
        fp.total_projects_completed,
        fp.success_rate,
        fp.rating,
        ARRAY_AGG(DISTINCT s.skill_name) FILTER (WHERE s.skill_name IS NOT NULL) as skills,
        ARRAY_AGG(DISTINCT pt.title) FILTER (WHERE pt.title IS NOT NULL) as portfolio_titles
      FROM freelancer_profiles fp
      LEFT JOIN freelancer_skills s ON s.freelancer_id = fp.freelancer_id
      LEFT JOIN portfolios pt ON pt.freelancer_id = fp.freelancer_id
      WHERE fp.freelancer_id = $1
      GROUP BY fp.profile_id
    `, [freelancerId]);

    return result.rows[0];
  }

  async getProjectData(projectId) {
    const result = await pool.query(`
      SELECT 
        title,
        description,
        category,
        skills_required,
        experience_level,
        project_duration,
        budget_min,
        budget_max,
        budget_type
      FROM projects
      WHERE project_id = $1
    `, [projectId]);

    return result.rows[0];
  }

  async createProposal(freelancer, project) {
    const prompt = `
You are a professional freelance proposal writer. 
Create a compelling, personalized proposal for this project.

FREELANCER:
- Title: ${freelancer.title || 'Freelancer'}
- Skills: ${freelancer.skills?.join(', ') || 'Various skills'}
- Experience: ${freelancer.total_projects_completed || 0} completed projects
- Success Rate: ${freelancer.success_rate || 0}%
- Rating: ${freelancer.rating || 0}/5
- Portfolio: ${freelancer.portfolio_titles?.slice(0, 3).join(', ') || 'No portfolio items'}

PROJECT:
- Title: ${project.title}
- Description: ${project.description.substring(0, 500)}${project.description.length > 500 ? '...' : ''}
- Required Skills: ${project.skills_required?.join(', ') || 'Not specified'}
- Duration: ${project.project_duration || 'Not specified'}
- Budget: $${project.budget_min || 0} - $${project.budget_max || 0}

Create a professional proposal with these sections:
1. Cover Letter (2-3 paragraphs: greeting, why you're perfect for this, past experience)
2. Relevant Skills (3-5 bullet points showing matching skills)
3. Approach/Plan (3-4 steps showing how you'll complete the project)
4. Timeline estimate (realistic completion time)
5. Closing statement (call to action, availability)

Keep it professional, concise, and personalized to this specific project.
`;

    try {
      const proposal = await aiService.generateJSON(prompt, {
        cover_letter: 'string (2-3 paragraphs)',
        relevant_skills: 'array of strings (3-5 items)',
        approach: 'array of strings (3-4 steps)',
        timeline: 'string (estimated completion time)',
        closing: 'string (closing statement)'
      });

      // Add metadata
      return {
        ...proposal,
        generated_at: new Date().toISOString(),
        ai_generated: true,
        project_title: project.title
      };
    } catch (error) {
      console.error('AI proposal creation error:', error);
      // Return a basic template if AI fails
      return this.getBasicTemplate(freelancer, project);
    }
  }

  getBasicTemplate(freelancer, project) {
    return {
      cover_letter: `Dear Client,

I am excited to submit my proposal for your project "${project.title}". With ${freelancer.total_projects_completed || 0} completed projects and a ${freelancer.success_rate || 0}% success rate, I am confident I can deliver excellent results.

My expertise in ${freelancer.skills?.slice(0, 3).join(', ') || 'relevant skills'} makes me well-suited for this project. I have successfully completed similar projects in the past and understand the requirements.

I look forward to the opportunity to work with you on this project.`,
      relevant_skills: freelancer.skills?.slice(0, 5) || ['Professional communication', 'Timely delivery', 'Quality work'],
      approach: [
        'Review project requirements and clarify any questions',
        'Create a detailed project plan with milestones',
        'Execute the work with regular progress updates',
        'Deliver final work with revisions as needed'
      ],
      timeline: project.project_duration || 'Will be discussed based on project scope',
      closing: 'I am available to start immediately and can discuss the project in detail. Looking forward to hearing from you.',
      generated_at: new Date().toISOString(),
      ai_generated: true,
      project_title: project.title,
      is_fallback: true
    };
  }

  /**
   * Improve existing proposal
   */
  async improveProposal(existingProposal) {
    const prompt = `
Improve this freelance proposal to make it more professional and compelling:

CURRENT PROPOSAL:
${existingProposal}

Make it:
- More professional and polite
- Clearer and more concise
- Better structured with proper paragraphs
- More persuasive and confident
- Fix any grammar or spelling errors

Return the improved version as plain text, maintaining a professional business tone.
`;

    try {
      const improved = await aiService.generateCompletion(prompt, {
        temperature: 0.7,
        maxTokens: 800
      });

      return improved;
    } catch (error) {
      console.error('Proposal improvement error:', error);
      throw new Error('Failed to improve proposal. Please try again.');
    }
  }
}

export default new AIProposalService();
