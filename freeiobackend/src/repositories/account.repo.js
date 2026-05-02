import { pool } from "../config/db.js";
import { Account } from "../models/account.model.js";

export class AccountRepo {
  // ============================
  // CREATE ACCOUNT
  // ============================
  static async create(account) {
    const query = `
      INSERT INTO accounts 
      (user_name, user_email, user_password, first_name, last_name, agree_terms, user_type, admin_role, is_age_confirmed)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      account.user_name,
      account.user_email,
      account.user_password,
      account.first_name,
      account.last_name,
      account.agree_terms,
      account.user_type,
      account.admin_role || null,
      account.is_age_confirmed
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  }

  // ============================
  // FIND BY ID
  // ============================
  static async findById(id) {
    // Try to get profile_picture from accounts, OR user_profile_images
    // Note: If accounts doesn't have the column, the query might fail. 
    // SAFEST APPROACH: Join and select. But if 'profile_picture' column doesn't exist in accounts, selecting it will error.
    // So we must rely on user_profile_images mostly if we can't alter accounts.

    // Check if we can select from accounts.profile_picture. 
    // To be safe against "column does not exist", we can wrap in try-catch or use the separate table we know exists.

    // Revised Strategy: Since we created user_profile_images table successfully, let's use it as the source of truth if the column on accounts is missing.
    // The previous error was "column profile_picture does not exist".

    const result = await pool.query(
      `SELECT a.*, upi.profile_picture as image_from_table
       FROM accounts a
       LEFT JOIN user_profile_images upi ON a.user_id = upi.user_id
       WHERE a.user_id = $1`,
      [id]
    );

    if (result.rows.length === 0) return undefined;

    const row = result.rows[0];
    const account = new Account(row).toDTO();

    // If we have an image in the separate table, use it.
    // If the account object happened to have profile_picture (if column existed), it would be in row.profile_picture
    // We prioritize the one we successfully wrote to.
    account.profile_picture = row.image_from_table || row.profile_picture;

    return account;
  }

  // ============================
  // FIND BY EMAIL
  // ============================
  static async findByEmail(email) {
    const result = await pool.query(
      `SELECT a.*, upi.profile_picture as image_from_table
       FROM accounts a
       LEFT JOIN user_profile_images upi ON a.user_id = upi.user_id
       WHERE a.user_email = $1`,
      [email]
    );

    if (result.rows.length === 0) return undefined;

    const row = result.rows[0];
    // Attach profile picture manually if needed, or rely on caller to map it
    row.profile_picture = row.image_from_table || row.profile_picture;

    return row;
  }

  // ============================
  // GET ALL ACCOUNTS
  // ============================
  static async findAll() {
    const result = await pool.query(`SELECT * FROM accounts`);

    return result.rows.map((row) => new Account(row).toDTO());
  }

  // ============================
  // UPDATE ACCOUNT
  // ============================
  static async updateAccount(account) {
    const query = `
      UPDATE accounts 
      SET 
        user_name = $1, 
        user_email = $2, 
        user_password = $3,
        first_name = $4,
        last_name = $5,
        agree_terms = $6,
        user_type = $7,
        is_age_confirmed = $8
      WHERE user_id = $9 
      RETURNING *
    `;

    const values = [
      account.user_name,
      account.user_email,
      account.user_password,
      account.first_name,
      account.last_name,
      account.agree_terms,
      account.user_type,
      account.is_age_confirmed,
      account.user_id
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) return undefined;

    return result.rows[0];
  }

  static async updateUserType(userId, userType) {
    const result = await pool.query(
      `UPDATE accounts
       SET user_type = $1,
           admin_role = NULL,
           updated_date = CURRENT_TIMESTAMP
       WHERE user_id = $2
       RETURNING *`,
      [userType, userId]
    );

    if (result.rows.length === 0) return undefined;
    return result.rows[0];
  }

  // ============================
  // UPDATE PASSWORD
  // ============================
  static async updatePassword(userId, hashedPassword) {
    const result = await pool.query(
      `UPDATE accounts
       SET user_password = $1,
           updated_date = CURRENT_TIMESTAMP
       WHERE user_id = $2
       RETURNING user_id, user_email, user_name`,
      [hashedPassword, userId]
    );

    if (result.rows.length === 0) return undefined;
    return result.rows[0];
  }

  // ============================
  // DELETE ALL
  // ============================
  static async deleteAll() {
    await pool.query(`DELETE FROM accounts`);
    return { message: "All accounts deleted" };
  }

  static async findRecipientsByAudience(audienceType) {
    const normalizedAudience = String(audienceType || "all_users").toLowerCase();

    const audienceQueries = {
      all_users: `SELECT user_id, user_email, user_name, first_name, user_type
                  FROM accounts
                  WHERE user_type IN ('client', 'freelancer')
                  ORDER BY created_date DESC`,
      freelancers: `SELECT user_id, user_email, user_name, first_name, user_type
                    FROM accounts
                    WHERE user_type = 'freelancer'
                    ORDER BY created_date DESC`,
      clients: `SELECT user_id, user_email, user_name, first_name, user_type
                FROM accounts
                WHERE user_type = 'client'
                ORDER BY created_date DESC`,
      admins: `SELECT user_id, user_email, user_name, first_name, user_type
               FROM accounts
               WHERE user_type IN ('admin', 'subadmin')
               ORDER BY created_date DESC`,
    };

    const result = await pool.query(audienceQueries[normalizedAudience] || audienceQueries.all_users);
    return result.rows;
  }

  // ============================
  // DELETE BY ID
  // ============================
  static async accountToDelete(id) {
    const result = await pool.query(
      `DELETE FROM accounts WHERE user_id = $1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) return undefined;

    return {
      message: "Account deleted successfully",
      account: new Account(result.rows[0]).toDTO(),
    };
  }
}
