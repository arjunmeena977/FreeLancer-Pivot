import { pool } from "../config/db.js";

export class EducationRepo {
  static async create(education) {
    const query = `
      INSERT INTO freelancer_education (
        freelancer_id, institution_name, degree, field_of_study, 
        start_date, end_date, is_current, grade, description, location
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      education.freelancer_id,
      education.institution_name,
      education.degree,
      education.field_of_study,
      education.start_date,
      education.end_date,
      education.is_current || false,
      education.grade,
      education.description,
      education.location
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_education WHERE freelancer_id = $1 ORDER BY is_current DESC, start_date DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(education_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_education WHERE education_id = $1`,
      [education_id]
    );
    return result.rows[0] || null;
  }

  static async update(education_id, updates) {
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
    values.push(education_id);

    const query = `UPDATE freelancer_education SET ${fields.join(', ')} WHERE education_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(education_id) {
    const result = await pool.query(
      `DELETE FROM freelancer_education WHERE education_id = $1 RETURNING *`,
      [education_id]
    );
    return result.rows[0];
  }

  static async verifyOwnership(education_id, freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_education WHERE education_id = $1 AND freelancer_id = $2`,
      [education_id, freelancer_id]
    );
    return result.rows[0] || null;
  }
}
