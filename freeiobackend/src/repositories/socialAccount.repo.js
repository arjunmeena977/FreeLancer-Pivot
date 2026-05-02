import { pool } from "../config/db.js";

export class SocialAccountRepo {
  static #isUndefinedTableError(err) {
    return err && (err.code === "42P01" || /relation .*social_accounts.* does not exist/i.test(err.message));
  }

  static async findByProviderUserId(provider, provider_user_id) {
    try {
      const result = await pool.query(
        `SELECT * FROM social_accounts WHERE provider = $1 AND provider_user_id = $2`,
        [provider, provider_user_id]
      );
      return result.rows[0] || null;
    } catch (err) {
      if (this.#isUndefinedTableError(err)) return null;
      throw err;
    }
  }

  static async findByProviderEmail(provider, provider_email) {
    if (!provider_email) return null;
    try {
      const result = await pool.query(
        `SELECT * FROM social_accounts WHERE provider = $1 AND provider_email = $2`,
        [provider, provider_email]
      );
      return result.rows[0] || null;
    } catch (err) {
      if (this.#isUndefinedTableError(err)) return null;
      throw err;
    }
  }

  static async upsertLink({ user_id, provider, provider_user_id, provider_email }) {
    try {
      const result = await pool.query(
        `INSERT INTO social_accounts (user_id, provider, provider_user_id, provider_email)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (provider, provider_user_id)
         DO UPDATE SET
           provider_email = COALESCE(EXCLUDED.provider_email, social_accounts.provider_email),
           updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [user_id, provider, provider_user_id, provider_email || null]
      );
      return result.rows[0];
    } catch (err) {
      if (this.#isUndefinedTableError(err)) return null;
      throw err;
    }
  }
}
