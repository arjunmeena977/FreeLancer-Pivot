import { pool } from "../config/db.js";
import { Milestone } from "../models/milestone.model.js";

export class MilestoneRepo {
  // Create milestone
  static async create(milestone) {
    const query = `
      INSERT INTO milestones (
        project_id, title, description, amount, due_date, status, order_index, deliverables
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      milestone.project_id,
      milestone.title,
      milestone.description,
      milestone.amount,
      milestone.due_date,
      milestone.status || 'pending',
      milestone.order_index,
      milestone.deliverables || null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Get all milestones for a project
  static async findByProject(project_id) {
    const result = await pool.query(
      `SELECT * FROM milestones WHERE project_id = $1 ORDER BY order_index ASC, created_at ASC`,
      [project_id]
    );
    return result.rows;
  }

  // Find milestone by ID
  static async findById(milestone_id) {
    const result = await pool.query(
      `SELECT * FROM milestones WHERE milestone_id = $1`,
      [milestone_id]
    );

    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  // Update milestone
  static async update(milestone_id, updates) {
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
    values.push(milestone_id);

    const query = `
      UPDATE milestones 
      SET ${fields.join(', ')}
      WHERE milestone_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Delete milestone
  static async delete(milestone_id) {
    const result = await pool.query(
      `DELETE FROM milestones WHERE milestone_id = $1 RETURNING *`,
      [milestone_id]
    );
    return result.rows[0];
  }

  // Get milestone statistics for a project
  static async getProjectMilestoneStats(project_id) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) FILTER (WHERE status = 'completed') as completed_count,
        COUNT(*) FILTER (WHERE status = 'approved') as approved_count,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
        COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress_count,
        COUNT(*) as total_count,
        SUM(amount) FILTER (WHERE status = 'approved') as total_approved_amount,
        SUM(amount) as total_amount
      FROM milestones
      WHERE project_id = $1`,
      [project_id]
    );
    return result.rows[0];
  }
}
