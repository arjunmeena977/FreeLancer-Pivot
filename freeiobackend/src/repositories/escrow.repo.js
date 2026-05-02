import { pool } from "../config/db.js";

export class EscrowRepo {
  static async create({ project_id, client_id, amount, notes }) {
    const result = await pool.query(
      `INSERT INTO escrow_deposits (project_id, client_id, amount, notes)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [project_id, client_id, amount, notes || null]
    );
    return result.rows[0];
  }

  static async findByProject(project_id) {
    const result = await pool.query(
      `SELECT * FROM escrow_deposits WHERE project_id = $1 ORDER BY created_at DESC`,
      [project_id]
    );
    return result.rows;
  }

  static async findById(deposit_id) {
    const result = await pool.query(
      `SELECT * FROM escrow_deposits WHERE deposit_id = $1`,
      [deposit_id]
    );
    return result.rows[0] || null;
  }

  static async getProjectEscrowTotal(project_id) {
    const result = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total_funded
       FROM escrow_deposits
       WHERE project_id = $1 AND status IN ('held', 'partially_released')`,
      [project_id]
    );
    return Number(result.rows[0].total_funded);
  }

  static async getReleasedTotal(project_id) {
    const result = await pool.query(
      `SELECT COALESCE(SUM(i.gross_amount), 0) as total_released
       FROM invoices i
       WHERE i.project_id = $1 AND i.status IN ('issued', 'paid')`,
      [project_id]
    );
    return Number(result.rows[0].total_released);
  }

  static async updateStatus(deposit_id, status) {
    const result = await pool.query(
      `UPDATE escrow_deposits
       SET status = $1, released_at = CASE WHEN $1 = 'released' THEN CURRENT_TIMESTAMP ELSE released_at END,
           updated_at = CURRENT_TIMESTAMP
       WHERE deposit_id = $2 RETURNING *`,
      [status, deposit_id]
    );
    return result.rows[0];
  }
}
