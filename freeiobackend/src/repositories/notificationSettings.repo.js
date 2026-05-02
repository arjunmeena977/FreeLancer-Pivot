import { pool } from "../config/db.js";

export class NotificationSettingsRepo {
  static async create(freelancer_id) {
    const query = `
      INSERT INTO notification_settings (freelancer_id)
      VALUES ($1)
      RETURNING *
    `;
    const result = await pool.query(query, [freelancer_id]);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM notification_settings WHERE freelancer_id = $1`,
      [freelancer_id]
    );
    return result.rows[0] || null;
  }

  static async update(freelancer_id, updates) {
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
    values.push(freelancer_id);

    const query = `UPDATE notification_settings SET ${fields.join(', ')} WHERE freelancer_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getOrCreate(freelancer_id) {
    let settings = await this.findByFreelancer(freelancer_id);
    if (!settings) {
      settings = await this.create(freelancer_id);
    }
    return settings;
  }
}
