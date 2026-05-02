import { pool } from "../config/db.js";

export class SubscriptionPlanRepo {
  static async findAll(includeInactive = false) {
    const query = includeInactive
      ? `SELECT * FROM subscription_plans ORDER BY price_usd ASC`
      : `SELECT * FROM subscription_plans WHERE is_active = true ORDER BY price_usd ASC`;
    const result = await pool.query(query);
    return result.rows;
  }

  static async findByType(plan_type) {
    const result = await pool.query(
      `SELECT * FROM subscription_plans WHERE plan_type = $1`,
      [plan_type]
    );
    return result.rows[0] || null;
  }

  static async findById(plan_id) {
    const result = await pool.query(
      `SELECT * FROM subscription_plans WHERE plan_id = $1`,
      [plan_id]
    );
    return result.rows[0] || null;
  }

  static async create(planData) {
    const { plan_type, plan_name, monthly_bids, price_usd, benefits } = planData;
    const result = await pool.query(
      `INSERT INTO subscription_plans (plan_type, plan_name, monthly_bids, price_usd, benefits)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [plan_type, plan_name, monthly_bids, price_usd, benefits]
    );
    return result.rows[0];
  }

  static async update(plan_id, updates) {
    const fields = [];
    const values = [];
    let idx = 1;

    for (const [key, val] of Object.entries(updates)) {
      if (val !== undefined && ['plan_name', 'monthly_bids', 'price_usd', 'benefits', 'is_active'].includes(key)) {
        fields.push(`${key} = $${idx}`);
        values.push(val);
        idx++;
      }
    }

    if (fields.length === 0) return this.findById(plan_id);

    values.push(plan_id);
    const result = await pool.query(
      `UPDATE subscription_plans SET ${fields.join(', ')} WHERE plan_id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(plan_id) {
    const result = await pool.query(
      `DELETE FROM subscription_plans WHERE plan_id = $1 RETURNING *`,
      [plan_id]
    );
    return result.rows[0];
  }
}
