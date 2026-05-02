import { pool } from "../config/db.js";

export class SeoRepo {
  static async getSettings() {
    const result = await pool.query(`SELECT * FROM seo_site_settings WHERE settings_id = 1 LIMIT 1`);
    return result.rows[0] || null;
  }

  static async updateSettings(updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
        paramIndex += 1;
      }
    });

    if (fields.length === 0) {
      return await this.getSettings();
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    const result = await pool.query(
      `UPDATE seo_site_settings SET ${fields.join(", ")} WHERE settings_id = 1 RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async upsertMediaAsset(asset) {
    const result = await pool.query(
      `INSERT INTO seo_media_assets (file_path, alt_text, entity_type, entity_id, field_name, original_name, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (file_path)
       DO UPDATE SET
         alt_text = EXCLUDED.alt_text,
         entity_type = EXCLUDED.entity_type,
         entity_id = EXCLUDED.entity_id,
         field_name = EXCLUDED.field_name,
         original_name = EXCLUDED.original_name,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        asset.file_path,
        asset.alt_text,
        asset.entity_type || null,
        asset.entity_id || null,
        asset.field_name || null,
        asset.original_name || null,
        asset.created_by || null,
      ]
    );

    return result.rows[0] || null;
  }
}