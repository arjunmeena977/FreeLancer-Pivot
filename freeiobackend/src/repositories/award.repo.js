import { pool } from "../config/db.js";

export class AwardRepo {
  static async create(award) {
    const query = `
      INSERT INTO freelancer_awards (
        freelancer_id, title, issuer, date_received, description, award_url
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      award.freelancer_id,
      award.title,
      award.issuer,
      award.date_received,
      award.description,
      award.award_url
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_awards WHERE freelancer_id = $1 ORDER BY date_received DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(award_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_awards WHERE award_id = $1`,
      [award_id]
    );
    return result.rows[0] || null;
  }

  static async update(award_id, updates) {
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
    values.push(award_id);

    const query = `UPDATE freelancer_awards SET ${fields.join(', ')} WHERE award_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(award_id) {
    const result = await pool.query(
      `DELETE FROM freelancer_awards WHERE award_id = $1 RETURNING *`,
      [award_id]
    );
    return result.rows[0];
  }

  static async verifyOwnership(award_id, freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM freelancer_awards WHERE award_id = $1 AND freelancer_id = $2`,
      [award_id, freelancer_id]
    );
    return result.rows[0] || null;
  }
}
