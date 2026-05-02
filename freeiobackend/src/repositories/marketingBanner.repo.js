import { pool } from "../config/db.js";

export class MarketingBannerRepo {
  static async create(banner) {
    const query = `
      INSERT INTO marketing_banners (
        title, placement, image_url, impressions, clicks, status, duration, created_by,
        offer_type, target_plan, headline, subheadline, cta_text, cta_url,
        audience_type, background_theme, starts_at, ends_at, is_upgrade_offer
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *
    `;

    const values = [
      banner.title,
      banner.placement,
      banner.image_url,
      banner.impressions,
      banner.clicks,
      banner.status,
      banner.duration,
      banner.created_by,
      banner.offer_type,
      banner.target_plan,
      banner.headline,
      banner.subheadline,
      banner.cta_text,
      banner.cta_url,
      banner.audience_type,
      banner.background_theme,
      banner.starts_at,
      banner.ends_at,
      banner.is_upgrade_offer,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(limit = 200, offset = 0) {
    const result = await pool.query(
      `SELECT * FROM marketing_banners
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  static async update(bannerId, updates) {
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
    values.push(bannerId);

    const query = `UPDATE marketing_banners SET ${fields.join(", ")}
      WHERE banner_id = $${paramIndex}
      RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
