import { pool } from "../config/db.js";

export class ProjectReactionRepo {
  // Add or update a reaction (like or dislike)
  static async upsertReaction(user_id, project_id, reaction_type) {
    const query = `
      INSERT INTO project_reactions (user_id, project_id, reaction_type)
      VALUES ($1, $2, $3)
      ON CONFLICT (project_id, user_id)
      DO UPDATE SET reaction_type = $3, updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    const result = await pool.query(query, [user_id, project_id, reaction_type]);
    return result.rows[0];
  }

  // Remove a reaction
  static async removeReaction(user_id, project_id) {
    const query = `
      DELETE FROM project_reactions
      WHERE user_id = $1 AND project_id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [user_id, project_id]);
    return result.rows[0];
  }

  // Get user's reaction for a project
  static async getUserReaction(user_id, project_id) {
    const query = `
      SELECT * FROM project_reactions
      WHERE user_id = $1 AND project_id = $2
    `;
    const result = await pool.query(query, [user_id, project_id]);
    return result.rows[0] || null;
  }

  // Get reaction counts for a project
  static async getReactionCounts(project_id) {
    const query = `
      SELECT 
        reaction_type,
        COUNT(*) as count
      FROM project_reactions
      WHERE project_id = $1
      GROUP BY reaction_type
    `;
    const result = await pool.query(query, [project_id]);
    
    const counts = { likes: 0, dislikes: 0 };
    result.rows.forEach(row => {
      if (row.reaction_type === 'like') counts.likes = parseInt(row.count);
      if (row.reaction_type === 'dislike') counts.dislikes = parseInt(row.count);
    });
    
    return counts;
  }

  // Get reaction counts for multiple projects
  static async getReactionCountsForProjects(project_ids) {
    if (!project_ids || project_ids.length === 0) return [];
    
    const query = `
      SELECT 
        project_id,
        reaction_type,
        COUNT(*) as count
      FROM project_reactions
      WHERE project_id = ANY($1)
      GROUP BY project_id, reaction_type
    `;
    const result = await pool.query(query, [project_ids]);
    
    // Transform to map format
    const countsMap = {};
    result.rows.forEach(row => {
      if (!countsMap[row.project_id]) {
        countsMap[row.project_id] = { likes: 0, dislikes: 0 };
      }
      if (row.reaction_type === 'like') {
        countsMap[row.project_id].likes = parseInt(row.count);
      }
      if (row.reaction_type === 'dislike') {
        countsMap[row.project_id].dislikes = parseInt(row.count);
      }
    });
    
    return countsMap;
  }

  // Get users who reacted to a project (with user details)
  static async getProjectReactions(project_id, reaction_type = null) {
    let query = `
      SELECT 
        pr.*,
        a.user_name,
        a.first_name,
        a.last_name,
        a.user_email
      FROM project_reactions pr
      LEFT JOIN accounts a ON pr.user_id = a.user_id
      WHERE pr.project_id = $1
    `;
    
    const params = [project_id];
    
    if (reaction_type) {
      query += ` AND pr.reaction_type = $2`;
      params.push(reaction_type);
    }
    
    query += ` ORDER BY pr.created_at DESC`;
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  // Get user's reactions for multiple projects
  static async getUserReactionsForProjects(user_id, project_ids) {
    if (!project_ids || project_ids.length === 0) return [];
    
    const query = `
      SELECT project_id, reaction_type
      FROM project_reactions
      WHERE user_id = $1 AND project_id = ANY($2)
    `;
    const result = await pool.query(query, [user_id, project_ids]);
    
    // Transform to map format
    const reactionsMap = {};
    result.rows.forEach(row => {
      reactionsMap[row.project_id] = row.reaction_type;
    });
    
    return reactionsMap;
  }
}
