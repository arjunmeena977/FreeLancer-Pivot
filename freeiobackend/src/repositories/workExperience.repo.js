import { pool } from "../config/db.js";

export class WorkExperienceRepo {
  static async create(experience) {
    const query = `
      INSERT INTO freelancer_work_experience (
        freelancer_id, company_name, position, employment_type, 
        location, start_date, end_date, is_current, description, skills_used
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      experience.freelancer_id,
      experience.company_name,
      experience.position,
      experience.employment_type,
      experience.location,
      experience.start_date,
      experience.end_date,
      experience.is_current || false,
      experience.description,
      experience.skills_used || []
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_work_experience WHERE freelancer_id = $1 ORDER BY is_current DESC, start_date DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(experience_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_work_experience WHERE experience_id = $1`,
      [experience_id]
    );
    return result.rows[0] || null;
  }

  static async update(experience_id, updates) {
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
    values.push(experience_id);

    const query = `UPDATE freelancer_work_experience SET ${fields.join(', ')} WHERE experience_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(experience_id) {
    const result = await pool.query(
      `DELETE FROM freelancer_work_experience WHERE experience_id = $1 RETURNING *`,
      [experience_id]
    );
    return result.rows[0];
  }

  static async verifyOwnership(experience_id, freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_work_experience WHERE experience_id = $1 AND freelancer_id = $2`,
      [experience_id, freelancer_id]
    );
    return result.rows[0] || null;
  }
}
