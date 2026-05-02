import { pool } from "../config/db.js";

export class AdminUserManagementRepo {
  /**
   * Find all users with filters and pagination
   */
  static async findAllUsers({ search, role, kycStatus, status, limit, offset }) {
    let query = `
      SELECT 
        a.user_id,
        a.user_name,
        a.user_email,
        a.user_type,
        a.account_status,
        a.banned_reason,
        a.created_date,
        a.admin_role,
        fp.profile_picture,
        fp.rating,
        fp.total_reviews,
        k.status as kyc_status,
        k.submitted_at as kyc_submitted_at
      FROM accounts a
      LEFT JOIN freelancer_profiles fp ON a.user_id = fp.freelancer_id
      LEFT JOIN kyc_verifications k ON a.user_id = k.freelancer_id
      WHERE a.user_type IN ('client', 'freelancer')
    `;

    const values = [];
    let paramIndex = 1;

    // Search filter
    if (search) {
      query += ` AND (a.user_name ILIKE $${paramIndex} OR a.user_email ILIKE $${paramIndex})`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    // Role filter
    if (role && (role === 'client' || role === 'freelancer')) {
      query += ` AND a.user_type = $${paramIndex}`;
      values.push(role);
      paramIndex++;
    }

    // KYC status filter
    if (kycStatus) {
      if (kycStatus === 'not_submitted') {
        query += ` AND k.status IS NULL`;
      } else {
        query += ` AND k.status = $${paramIndex}`;
        values.push(kycStatus);
        paramIndex++;
      }
    }

    // Account status filter
    if (status) {
      query += ` AND a.account_status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    query += ` ORDER BY a.created_date DESC`;
    
    // Pagination
    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const result = await pool.query(query, values);
    return result.rows;
  }

  /**
   * Count users with filters
   */
  static async countUsers({ search, role, kycStatus, status }) {
    let query = `
      SELECT COUNT(DISTINCT a.user_id) as count
      FROM accounts a
      LEFT JOIN kyc_verifications k ON a.user_id = k.freelancer_id
      WHERE a.user_type IN ('client', 'freelancer')
    `;

    const values = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (a.user_name ILIKE $${paramIndex} OR a.user_email ILIKE $${paramIndex})`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    if (role && (role === 'client' || role === 'freelancer')) {
      query += ` AND a.user_type = $${paramIndex}`;
      values.push(role);
      paramIndex++;
    }

    if (kycStatus) {
      if (kycStatus === 'not_submitted') {
        query += ` AND k.status IS NULL`;
      } else {
        query += ` AND k.status = $${paramIndex}`;
        values.push(kycStatus);
        paramIndex++;
      }
    }

    if (status) {
      query += ` AND a.account_status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    const result = await pool.query(query, values);
    return parseInt(result.rows[0].count);
  }

  /**
   * Find user by ID with full details
   */
  static async findUserById(userId) {
    const query = `
      SELECT 
        a.*,
        fp.profile_picture,
        fp.title as freelancer_title,
        fp.bio,
        fp.hourly_rate,
        fp.rating,
        fp.total_reviews,
        fp.total_projects_completed,
        cp.company_name,
        k.status as kyc_status,
        k.id_type,
        k.status as kyc_verification_status,
        k.submitted_at as kyc_submitted_at,
        k.verified_at as kyc_verified_at,
        k.admin_notes as kyc_admin_notes
      FROM accounts a
      LEFT JOIN freelancer_profiles fp ON a.user_id = fp.freelancer_id
      LEFT JOIN client_profiles cp ON a.user_id = cp.client_id
      LEFT JOIN kyc_verifications k ON a.user_id = k.freelancer_id
      WHERE a.user_id = $1
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  /**
   * Update user account status
   */
  static async updateUserStatus(userId, updates) {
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

    fields.push(`updated_date = CURRENT_TIMESTAMP`);
    values.push(userId);

    const query = `
      UPDATE accounts 
      SET ${fields.join(', ')} 
      WHERE user_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Update KYC status
   */
  static async updateKYCStatus(userId, updates) {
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
    values.push(userId);

    const query = `
      UPDATE kyc_verifications 
      SET ${fields.join(', ')} 
      WHERE freelancer_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }
}
