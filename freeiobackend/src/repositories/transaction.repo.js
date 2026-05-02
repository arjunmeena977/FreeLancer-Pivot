import { pool } from "../config/db.js";

export class TransactionRepo {
  static async create(transaction) {
    const query = `
      INSERT INTO transactions (
        wallet_id, project_id, type, amount, status, description, reference_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      transaction.wallet_id,
      transaction.project_id,
      transaction.type,
      transaction.amount,
      transaction.status || 'pending',
      transaction.description,
      transaction.reference_id
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findByWallet(wallet_id, limit = 50, offset = 0) {
    const result = await pool.query(
      `SELECT * FROM transactions 
       WHERE wallet_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [wallet_id, limit, offset]
    );
    return result.rows;
  }

  static async findPendingByWallet(wallet_id) {
    const result = await pool.query(
      `SELECT * FROM transactions 
       WHERE wallet_id = $1 AND type = 'pending' AND status = 'pending'
       ORDER BY created_at DESC`,
      [wallet_id]
    );
    return result.rows;
  }

  static async findHeldByWallet(wallet_id) {
    const result = await pool.query(
      `SELECT * FROM transactions 
       WHERE wallet_id = $1 AND type = 'hold' AND status = 'completed'
       ORDER BY created_at DESC`,
      [wallet_id]
    );
    return result.rows;
  }

  static async update(transaction_id, updates) {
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
    values.push(transaction_id);

    const query = `UPDATE transactions SET ${fields.join(', ')} WHERE transaction_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
