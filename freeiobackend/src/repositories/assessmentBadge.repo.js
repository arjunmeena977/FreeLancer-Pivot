import { pool } from "../config/db.js";

export class AssessmentBadgeRepo {
  static #tableEnsured = false;

  static async ensureTable() {
    if (this.#tableEnsured) return;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS freelancer_assessment_badges (
        freelancer_id uuid PRIMARY KEY REFERENCES accounts(user_id) ON DELETE CASCADE,
        is_top_ten_percent BOOLEAN DEFAULT FALSE,
        marked_by uuid REFERENCES accounts(user_id) ON DELETE SET NULL,
        marked_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_freelancer_assessment_badges_top_ten ON freelancer_assessment_badges(is_top_ten_percent)`
    );

    this.#tableEnsured = true;
  }

  static async setTopTenPercent(freelancerId, isTopTenPercent, markedBy) {
    await this.ensureTable();

    const result = await pool.query(
      `
        INSERT INTO freelancer_assessment_badges (freelancer_id, is_top_ten_percent, marked_by, marked_at)
        VALUES ($1, $2, CASE WHEN $2 THEN $3 ELSE NULL END, CASE WHEN $2 THEN CURRENT_TIMESTAMP ELSE NULL END)
        ON CONFLICT (freelancer_id)
        DO UPDATE SET
          is_top_ten_percent = EXCLUDED.is_top_ten_percent,
          marked_by = CASE WHEN EXCLUDED.is_top_ten_percent THEN EXCLUDED.marked_by ELSE NULL END,
          marked_at = CASE WHEN EXCLUDED.is_top_ten_percent THEN CURRENT_TIMESTAMP ELSE NULL END,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *
      `,
      [freelancerId, Boolean(isTopTenPercent), markedBy || null]
    );

    return result.rows[0] || null;
  }
}
