import { pool } from "../config/db.js";

export class MarketingNewsletterRepo {
  static async create(newsletter) {
    const query = `
      INSERT INTO marketing_newsletters (
        title, subject, audience, send_time, open_rate, click_rate, status, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      newsletter.title,
      newsletter.subject,
      newsletter.audience,
      newsletter.send_time,
      newsletter.open_rate,
      newsletter.click_rate,
      newsletter.status,
      newsletter.created_by,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(limit = 200, offset = 0) {
    const result = await pool.query(
      `SELECT * FROM marketing_newsletters
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  static async update(newsletterId, updates) {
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

    if (fields.length === 0) return null;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(newsletterId);

    const query = `UPDATE marketing_newsletters SET ${fields.join(", ")}
      WHERE newsletter_id = $${paramIndex}
      RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
