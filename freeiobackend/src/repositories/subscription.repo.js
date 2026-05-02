import { pool } from "../config/db.js";

export class SubscriptionRepo {
  static async create(subscription) {
    const query = `
      INSERT INTO subscriptions (
        freelancer_id, plan_name, plan_type, price, billing_cycle, bid_credits,
        features, start_date, end_date, auto_renew, status, payment_method
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const values = [
      subscription.freelancer_id,
      subscription.plan_name,
      subscription.plan_type,
      subscription.price,
      subscription.billing_cycle,
      subscription.bid_credits,
      subscription.features,
      subscription.start_date,
      subscription.end_date,
      subscription.auto_renew,
      subscription.status || 'active',
      subscription.payment_method || null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findCurrentByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM subscriptions 
       WHERE freelancer_id = $1 AND status = 'active' AND end_date > NOW()
       ORDER BY created_at DESC 
       LIMIT 1`,
      [freelancer_id]
    );
    return result.rows[0] || null;
  }

  static async findByFreelancer(freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM subscriptions 
       WHERE freelancer_id = $1 
       ORDER BY created_at DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  static async update(subscription_id, updates) {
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
    values.push(subscription_id);

    const query = `UPDATE subscriptions SET ${fields.join(', ')} WHERE subscription_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async incrementUsedCredits(subscription_id) {
    const result = await pool.query(
      `UPDATE subscriptions SET used_bid_credits = used_bid_credits + 1 WHERE subscription_id = $1 RETURNING *`,
      [subscription_id]
    );
    return result.rows[0];
  }
}
