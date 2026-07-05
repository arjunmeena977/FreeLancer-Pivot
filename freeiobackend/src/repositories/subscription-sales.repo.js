import { pool } from "../config/db.js";

export class SubscriptionSalesRepo {
  static async getActiveSale() {
    const query = `
      SELECT * FROM subscription_sales_offers 
      WHERE is_active = true 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query);
    const offers = result.rows;

    const now = new Date();

    for (const offer of offers) {
      if (offer.condition_type === "date") {
        const start = offer.start_date ? new Date(offer.start_date) : null;
        const end = offer.end_date ? new Date(offer.end_date) : null;
        if ((!start || now >= start) && (!end || now <= end)) {
          return offer;
        }
      } else if (offer.condition_type === "subscriber_count") {
        // Count non-free active subscriptions
        const countQuery = `
          SELECT COUNT(*) as count FROM subscriptions 
          WHERE plan_type != 'free' AND status = 'active'
        `;
        const countResult = await pool.query(countQuery);
        const count = parseInt(countResult.rows[0].count || 0, 10);
        if (offer.subscriber_limit && count < offer.subscriber_limit) {
          return {
            ...offer,
            current_subscribers_count: count
          };
        }
      }
    }
    return null;
  }

  static async findAll() {
    const result = await pool.query(`SELECT * FROM subscription_sales_offers ORDER BY created_at DESC`);
    return result.rows;
  }

  static async findById(id) {
    const result = await pool.query(`SELECT * FROM subscription_sales_offers WHERE offer_id = $1`, [id]);
    return result.rows[0] || null;
  }

  static async create(offerData) {
    const { sale_name, discount_percent, condition_type, start_date, end_date, subscriber_limit, is_active = true } = offerData;
    const result = await pool.query(
      `INSERT INTO subscription_sales_offers (sale_name, discount_percent, condition_type, start_date, end_date, subscriber_limit, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [sale_name, discount_percent, condition_type, start_date, end_date, subscriber_limit, is_active]
    );
    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];
    let idx = 1;

    for (const [key, val] of Object.entries(updates)) {
      if (val !== undefined && ["sale_name", "discount_percent", "condition_type", "start_date", "end_date", "subscriber_limit", "is_active"].includes(key)) {
        fields.push(`${key} = $${idx}`);
        values.push(val);
        idx++;
      }
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    const result = await pool.query(
      `UPDATE subscription_sales_offers SET ${fields.join(", ")} WHERE offer_id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id) {
    const result = await pool.query(`DELETE FROM subscription_sales_offers WHERE offer_id = $1 RETURNING *`, [id]);
    return result.rows[0];
  }
}
