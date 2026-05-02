import { pool } from "../config/db.js";

export class WithdrawalRepo {
  static async create(withdrawal) {
    const query = `
      INSERT INTO withdrawals (
        freelancer_id, amount, payment_method, payment_details, status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [
      withdrawal.freelancer_id,
      withdrawal.amount,
      withdrawal.payment_method,
      withdrawal.payment_details,
      withdrawal.status || 'pending'
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByFreelancer(freelancer_id, limit = 50, offset = 0) {
    const result = await pool.query(
      `SELECT * FROM withdrawals 
       WHERE freelancer_id = $1 
       ORDER BY requested_at DESC 
       LIMIT $2 OFFSET $3`,
      [freelancer_id, limit, offset]
    );
    return result.rows;
  }

  static async findById(withdrawal_id) {
    const result = await pool.query(
      `SELECT * FROM withdrawals WHERE withdrawal_id = $1`,
      [withdrawal_id]
    );
    return result.rows[0] || null;
  }

  static async update(withdrawal_id, updates) {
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
    values.push(withdrawal_id);

    const query = `UPDATE withdrawals SET ${fields.join(', ')} WHERE withdrawal_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
