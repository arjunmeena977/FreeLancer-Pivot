import { pool } from "../config/db.js";

export class PortfolioRepo {
  static async create(portfolio) {
    const query = `
      INSERT INTO portfolios (
        freelancer_id, title, description, images, project_link, 
        skills_used, completion_date, is_featured
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      portfolio.freelancer_id,
      portfolio.title,
      portfolio.description,
      portfolio.images,
      portfolio.project_link,
      portfolio.skills_used,
      portfolio.completion_date,
      portfolio.is_featured || false
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM portfolios WHERE freelancer_id = $1 ORDER BY is_featured DESC, created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async findById(portfolio_id) {
    const result = await pool.query(
      `SELECT * FROM portfolios WHERE portfolio_id = $1`,
      [portfolio_id]
    );
    return result.rows[0] || null;
  }

  static async update(portfolio_id, updates) {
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
    values.push(portfolio_id);

    const query = `UPDATE portfolios SET ${fields.join(', ')} WHERE portfolio_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(portfolio_id) {
    const result = await pool.query(`DELETE FROM portfolios WHERE portfolio_id = $1 RETURNING *`, [portfolio_id]);
    return result.rows[0];
  }
}
