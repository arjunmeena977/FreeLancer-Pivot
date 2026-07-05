import { pool } from "../config/db.js";
import { Project } from "../models/project.model.js";

export class ProjectRepo {
  // Get all open projects for freelancer to browse
  static async findOpenProjects(filters = {}, limit = 20, offset = 0) {
    // Build WHERE clause
    let whereClause = `WHERE p.status = 'open' AND p.freelancer_id IS NULL`;
    const values = [];
    let paramIndex = 1;

    if (filters.category) {
      whereClause += ` AND p.category = $${paramIndex}`;
      values.push(filters.category);
      paramIndex++;
    }

    if (filters.min_budget) {
      whereClause += ` AND (p.fixed_budget >= $${paramIndex} OR p.budget_min >= $${paramIndex})`;
      values.push(filters.min_budget);
      paramIndex++;
    }

    if (filters.max_budget) {
      whereClause += ` AND (p.fixed_budget <= $${paramIndex} OR p.budget_max <= $${paramIndex})`;
      values.push(filters.max_budget);
      paramIndex++;
    }

    if (filters.skills) {
      whereClause += ` AND p.skills_required && $${paramIndex}`;
      values.push(filters.skills);
      paramIndex++;
    }

    if (filters.experience_level) {
      whereClause += ` AND p.experience_level = $${paramIndex}`;
      values.push(filters.experience_level);
      paramIndex++;
    }

    if (filters.search) {
      whereClause += ` AND (p.title ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      values.push(`%${filters.search}%`);
      paramIndex++;
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM projects p
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total);

    // Get paginated results
    const dataQuery = `
      SELECT p.*, 
        a.user_name as client_name,
        a.user_email as client_email,
        a.first_name as client_first_name,
        a.last_name as client_last_name
      FROM projects p
      LEFT JOIN accounts a ON p.client_id = a.user_id
      ${whereClause}
      ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    values.push(limit, offset);

    const result = await pool.query(dataQuery, values);

    return {
      data: result.rows,
      total: total,
      limit: limit,
      offset: offset,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Find project by ID
  static async findById(project_id) {
    const result = await pool.query(
      `SELECT p.*, 
        a.user_name as client_name,
        a.user_email as client_email,
        a.first_name as client_first_name,
        a.last_name as client_last_name
      FROM projects p
      LEFT JOIN accounts a ON p.client_id = a.user_id
      WHERE p.project_id = $1`,
      [project_id]
    );

    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  // Get active projects for a freelancer
  static async findActiveByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT p.*, 
        a.user_name as client_name,
        a.user_email as client_email
      FROM projects p
      LEFT JOIN accounts a ON p.client_id = a.user_id
      WHERE p.freelancer_id = $1 AND p.status = 'in_progress'
      ORDER BY p.created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  // Get all projects by freelancer (completed, in-progress, etc.)
  static async findByFreelancer(freelancer_id, status = null) {
    let query = `
      SELECT p.*, 
        a.user_name as client_name,
        a.user_email as client_email
      FROM projects p
      LEFT JOIN accounts a ON p.client_id = a.user_id
      WHERE p.freelancer_id = $1
    `;
    const values = [freelancer_id];

    if (status) {
      query += ` AND p.status = $2`;
      values.push(status);
    }

    query += ` ORDER BY p.created_at DESC`;

    const result = await pool.query(query, values);
    return result.rows;
  }

  // Get all projects posted by a client
  static async findByClient(client_id, status = null) {
    let query = `
      SELECT p.*, 
        a.user_name as freelancer_name,
        a.user_email as freelancer_email,
        COUNT(b.bid_id) as total_bids
      FROM projects p
      LEFT JOIN accounts a ON p.freelancer_id = a.user_id
      LEFT JOIN bids b ON p.project_id = b.project_id
      WHERE p.client_id = $1
    `;
    const values = [client_id];

    if (status) {
      query += ` AND p.status = $2`;
      values.push(status);
    }

    query += ` 
      GROUP BY p.project_id, a.user_name, a.user_email
      ORDER BY p.created_at DESC
    `;

    const result = await pool.query(query, values);
    return result.rows;
  }

  // Create project (mainly for clients, but included for completeness)
  static async create(project) {
    const query = `
      INSERT INTO projects (
        client_id, freelancer_id, title, description, budget_min, budget_max, fixed_budget, 
        budget_type, category, subcategory, skills_required, experience_level,
        project_duration, deadline, attachments, status, slug, meta_title,
        meta_description, schema_json, hired_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
      RETURNING *
    `;

    const values = [
      project.client_id,
      project.freelancer_id || null,
      project.title,
      project.description,
      project.budget_min,
      project.budget_max,
      project.fixed_budget,
      project.budget_type,
      project.category,
      project.subcategory,
      project.skills_required,
      project.experience_level,
      project.project_duration,
      project.deadline,
      project.attachments,
      project.status || 'open',
      project.slug,
      project.meta_title,
      project.meta_description,
      project.schema_json,
      project.hired_at || null,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findPublicForSitemap() {
    const result = await pool.query(
      `SELECT project_id, slug, updated_at, created_at
       FROM projects
       WHERE status = 'open' AND slug IS NOT NULL`
    );
    return result.rows;
  }

  // Update project
  static async update(project_id, updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
        paramIndex++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(project_id);

    const query = `
      UPDATE projects 
      SET ${fields.join(', ')}
      WHERE project_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Increment bid count
  static async incrementBidCount(project_id) {
    const result = await pool.query(
      `UPDATE projects SET total_bids = total_bids + 1 WHERE project_id = $1 RETURNING total_bids`,
      [project_id]
    );
    return result.rows[0];
  }

  // Get project count by status for a freelancer
  static async getFreelancerProjectStats(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) FILTER (WHERE status = 'in_progress') as active_count,
        COUNT(*) FILTER (WHERE status = 'completed') as completed_count,
        COUNT(*) as total_count
      FROM projects
      WHERE freelancer_id = $1`,
      [freelancer_id]
    );
    return result.rows[0];
  }

  // AI Matching - Get projects matching freelancer skills
  static async findMatchingProjects(freelancer_id, limit = 10) {
    const query = `
      SELECT p.*, 
        a.user_name as client_name,
        a.user_email as client_email,
        a.first_name as client_first_name,
        a.last_name as client_last_name,
        cp.company_logo as client_avatar,
        cp.location as client_location,
        (
          SELECT COUNT(*) 
          FROM unnest(p.skills_required) skill 
          WHERE skill = ANY(
            SELECT skill_name 
            FROM freelancer_skills 
            WHERE freelancer_id = $1
          )
        ) as matching_skills_count
      FROM projects p
      LEFT JOIN accounts a ON p.client_id = a.user_id
      LEFT JOIN client_profiles cp ON p.client_id = cp.client_id
      WHERE p.status = 'open'
        AND p.skills_required::text[] && (
          SELECT array_agg(skill_name::text) 
          FROM freelancer_skills 
          WHERE freelancer_id = $1
        )::text[]
      ORDER BY matching_skills_count DESC, p.created_at DESC
      LIMIT $2
    `;

    let result = await pool.query(query, [freelancer_id, limit]);

    if (result.rows.length === 0) {
      const fallbackQuery = `
        SELECT p.*, 
          a.user_name as client_name,
          a.user_email as client_email,
          a.first_name as client_first_name,
          a.last_name as client_last_name,
          cp.company_logo as client_avatar,
          cp.location as client_location,
          0 as matching_skills_count
        FROM projects p
        LEFT JOIN accounts a ON p.client_id = a.user_id
        LEFT JOIN client_profiles cp ON p.client_id = cp.client_id
        WHERE p.status = 'open'
        ORDER BY p.created_at DESC
        LIMIT $1
      `;
      result = await pool.query(fallbackQuery, [limit]);
    }

    return result.rows;
  }

  // Find pending direct project offers for a freelancer
  static async findOffersByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT p.*, 
        a.user_name as client_name,
        a.user_email as client_email,
        a.first_name as client_first_name,
        a.last_name as client_last_name
      FROM projects p
      LEFT JOIN accounts a ON p.client_id = a.user_id
      WHERE p.freelancer_id = $1 AND p.status = 'open'
      ORDER BY p.created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }
}
