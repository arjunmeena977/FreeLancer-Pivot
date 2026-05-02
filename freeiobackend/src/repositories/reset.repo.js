import { pool } from "../config/db.js";

export class ResetRepo {

  static async deleteOldOtp(email) {
    await pool.query(`DELETE FROM reset_password_tokens WHERE email = $1`, [email]);
  }

  static async createOtp({ email, otp, expires_at }) {
    const result = await pool.query(
      `INSERT INTO reset_password_tokens (email, otp, expires_at) 
       VALUES ($1, $2, $3) RETURNING *`,
      [email, otp, expires_at]
    );
    return result.rows[0];
  }

  static async findOtp(email) {
    const result = await pool.query(
      `SELECT * FROM reset_password_tokens 
       WHERE email = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [email]
    );
    return result.rows[0];
  }

  static async deleteOtp(email) {
    await pool.query(`DELETE FROM reset_password_tokens WHERE email = $1`, [email]);
  }
}
