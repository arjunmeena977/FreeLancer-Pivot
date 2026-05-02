import { pool } from "../config/db.js";

export class MarketingCampaignRepo {
  static async create(campaign) {
    const query = `
      INSERT INTO marketing_campaigns (
        name, subject, recipients, open_rate, click_rate, status, send_time, created_by,
        campaign_type, channel, audience_type, email_body, preview_text,
        coupon_code, coupon_discount_type, coupon_discount_value, coupon_description,
        cta_text, cta_url, push_title, push_message, onesignal_segments,
        sent_count, push_success_count, last_run_at
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13,
        $14, $15, $16, $17,
        $18, $19, $20, $21, $22,
        $23, $24, $25
      )
      RETURNING *
    `;

    const values = [
      campaign.name,
      campaign.subject,
      campaign.recipients,
      campaign.open_rate,
      campaign.click_rate,
      campaign.status,
      campaign.send_time,
      campaign.created_by,
      campaign.campaign_type,
      campaign.channel,
      campaign.audience_type,
      campaign.email_body,
      campaign.preview_text,
      campaign.coupon_code,
      campaign.coupon_discount_type,
      campaign.coupon_discount_value,
      campaign.coupon_description,
      campaign.cta_text,
      campaign.cta_url,
      campaign.push_title,
      campaign.push_message,
      campaign.onesignal_segments,
      campaign.sent_count || 0,
      campaign.push_success_count || 0,
      campaign.last_run_at || null,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(limit = 200, offset = 0) {
    const result = await pool.query(
      `SELECT * FROM marketing_campaigns
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  static async findById(campaignId) {
    const result = await pool.query(
      `SELECT * FROM marketing_campaigns WHERE campaign_id = $1 LIMIT 1`,
      [campaignId]
    );
    return result.rows[0] || null;
  }

  static async update(campaignId, updates) {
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
    values.push(campaignId);

    const query = `UPDATE marketing_campaigns SET ${fields.join(", ")}
      WHERE campaign_id = $${paramIndex}
      RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
