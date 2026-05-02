import { pool } from "../config/db.js";
import { Bid } from "../models/bid.model.js";

export class BidRepo {
  // Create a new bid
  static async create(bid) {
    const query = `
      INSERT INTO bids (
        project_id, freelancer_id, amount, proposal, delivery_time,
        status, cover_letter, attachments
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      bid.project_id,
      bid.freelancer_id,
      bid.amount,
      bid.proposal,
      bid.delivery_time,
      bid.status || 'pending',
      bid.cover_letter,
      bid.attachments
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Find all bids by freelancer
  static async findByFreelancer(freelancer_id, status = null) {
    console.log('[BidRepo.findByFreelancer] Searching for bids with freelancer_id:', freelancer_id, 'Type:', typeof freelancer_id);
    console.log('[BidRepo.findByFreelancer] Status filter:', status);
    
    let query = `
      SELECT b.*, 
        p.title as project_title,
        p.budget_min, p.budget_max, p.fixed_budget, p.budget_type,
        p.status as project_status,
        p.deadline as project_deadline,
        a.user_name as client_name,
        a.user_email as client_email
      FROM bids b
      LEFT JOIN projects p ON b.project_id = p.project_id
      LEFT JOIN accounts a ON p.client_id = a.user_id
      WHERE b.freelancer_id = $1
    `;
    const values = [freelancer_id];

    if (status) {
      query += ` AND b.status = $2`;
      values.push(status);
    }

    query += ` ORDER BY b.created_at DESC`;

    console.log('[BidRepo.findByFreelancer] Executing query with values:', values);
    const result = await pool.query(query, values);
    console.log('[BidRepo.findByFreelancer] Query returned', result.rows.length, 'rows');
    
    if (result.rows.length > 0) {
      console.log('[BidRepo.findByFreelancer] Sample bid:', JSON.stringify(result.rows[0]));
    } else {
      console.log('[BidRepo.findByFreelancer] No bids found for freelancer_id:', freelancer_id);
    }
    
    return result.rows;
  }

  // Find bid by ID
  static async findById(bid_id) {
    const result = await pool.query(
      `SELECT b.*, 
        p.title as project_title,
        p.description as project_description,
        p.budget_min, p.budget_max, p.fixed_budget,
        a.user_name as client_name
      FROM bids b
      LEFT JOIN projects p ON b.project_id = p.project_id
      LEFT JOIN accounts a ON p.client_id = a.user_id
      WHERE b.bid_id = $1`,
      [bid_id]
    );

    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  // Check if freelancer already bid on project
  static async findByProjectAndFreelancer(project_id, freelancer_id) {
    const result = await pool.query(
      `SELECT * FROM bids WHERE project_id = $1 AND freelancer_id = $2`,
      [project_id, freelancer_id]
    );

    if (result.rows.length === 0) return null;
    return result.rows[0];
  }

  // Update bid
  static async update(bid_id, updates) {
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
    values.push(bid_id);

    const query = `
      UPDATE bids 
      SET ${fields.join(', ')}
      WHERE bid_id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Delete bid
  static async delete(bid_id) {
    const result = await pool.query(
      `DELETE FROM bids WHERE bid_id = $1 RETURNING *`,
      [bid_id]
    );
    return result.rows[0];
  }

  // Get bid statistics for freelancer
  static async getFreelancerBidStats(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
        COUNT(*) FILTER (WHERE status = 'accepted') as won_count,
        COUNT(*) FILTER (WHERE status = 'rejected') as lost_count,
        COUNT(*) as total_count,
        AVG(amount) as average_bid_amount
      FROM bids
      WHERE freelancer_id = $1`,
      [freelancer_id]
    );
    return result.rows[0];
  }

  // Get recent bids for a freelancer
  static async getRecentBids(freelancer_id, limit = 5) {
    const result = await pool.query(
      `SELECT b.*, 
        p.title as project_title,
        p.status as project_status
      FROM bids b
      LEFT JOIN projects p ON b.project_id = p.project_id
      WHERE b.freelancer_id = $1
      ORDER BY b.created_at DESC
      LIMIT $2`,
      [freelancer_id, limit]
    );
    return result.rows;
  }

  // Get all bids for a project (for clients to view proposals)
  // Includes ranking-relevant data: verification, subscription, skill match
  static async findByProject(project_id) {
    console.log("[BidRepo] Fetching bids for project_id:", project_id, "Type:", typeof project_id);
    
    const result = await pool.query(
      `SELECT b.*, 
        a.user_name as freelancer_name,
        a.user_email as freelancer_email,
        fp.profile_picture,
        fp.title as freelancer_title,
        fp.hourly_rate,
        COALESCE(fp.rating, 0) as rating,
        COALESCE(fp.total_reviews, 0) as review_count,
        COALESCE(fp.total_projects_completed, 0) as projects_completed,
        COALESCE(fp.success_rate, 0) as success_rate,
        CASE WHEN kyc.status = 'verified' THEN true ELSE false END as is_verified,
        COALESCE(sub.plan_type, 'free') as plan_type,
        COALESCE(sub.plan_name, 'Free') as plan_name,
        COALESCE(skill_match.matched_count, 0) as matched_skill_count,
        p.skills_required,
        p.budget_min, p.budget_max, p.fixed_budget, p.budget_type
      FROM bids b
      INNER JOIN accounts a ON b.freelancer_id = a.user_id
      LEFT JOIN freelancer_profiles fp ON b.freelancer_id = fp.freelancer_id
      LEFT JOIN projects p ON b.project_id = p.project_id
      LEFT JOIN LATERAL (
        SELECT status FROM kyc_verifications
        WHERE user_id = b.freelancer_id
        ORDER BY created_at DESC LIMIT 1
      ) kyc ON true
      LEFT JOIN LATERAL (
        SELECT s.plan_type, sp.plan_name
        FROM subscriptions s
        LEFT JOIN subscription_plans sp ON s.plan_type = sp.plan_type
        WHERE s.freelancer_id = b.freelancer_id
          AND s.status = 'active'
        ORDER BY s.created_at DESC LIMIT 1
      ) sub ON true
      LEFT JOIN LATERAL (
        SELECT COUNT(*) as matched_count
        FROM freelancer_skills fs
        WHERE fs.freelancer_id = b.freelancer_id
          AND fs.skill_name = ANY(p.skills_required)
      ) skill_match ON true
      WHERE b.project_id = $1::uuid
      ORDER BY b.created_at DESC`,
      [project_id]
    );
    
    console.log("[BidRepo] Query returned", result.rows.length, "rows");
    return result.rows;
  }

  // Get all bids for all projects owned by a client
  // Includes ranking-relevant data: verification, subscription, skill match
  static async findByClientProjects(client_id, status = null) {
    console.log('[BidRepo.findByClientProjects] Fetching bids for client_id:', client_id, 'status:', status || 'all');
    
    let query = `
      SELECT b.*, 
        p.title as project_title,
        p.project_id,
        p.description as project_description,
        p.budget_min, p.budget_max, p.fixed_budget, p.budget_type,
        p.status as project_status,
        p.skills_required,
        a.user_name as freelancer_name,
        a.user_email as freelancer_email,
        a.user_id as freelancer_id,
        fp.profile_picture,
        fp.title as freelancer_title,
        fp.hourly_rate,
        COALESCE(fp.rating, 0) as rating,
        COALESCE(fp.total_reviews, 0) as review_count,
        COALESCE(fp.total_projects_completed, 0) as projects_completed,
        COALESCE(fp.success_rate, 0) as success_rate,
        CASE WHEN kyc.status = 'verified' THEN true ELSE false END as is_verified,
        COALESCE(sub.plan_type, 'free') as plan_type,
        COALESCE(sub.plan_name, 'Free') as plan_name,
        COALESCE(skill_match.matched_count, 0) as matched_skill_count
      FROM bids b
      INNER JOIN projects p ON b.project_id = p.project_id
      INNER JOIN accounts a ON b.freelancer_id = a.user_id
      LEFT JOIN freelancer_profiles fp ON b.freelancer_id = fp.freelancer_id
      LEFT JOIN LATERAL (
        SELECT status FROM kyc_verifications
        WHERE user_id = b.freelancer_id
        ORDER BY created_at DESC LIMIT 1
      ) kyc ON true
      LEFT JOIN LATERAL (
        SELECT s.plan_type, sp.plan_name
        FROM subscriptions s
        LEFT JOIN subscription_plans sp ON s.plan_type = sp.plan_type
        WHERE s.freelancer_id = b.freelancer_id
          AND s.status = 'active'
        ORDER BY s.created_at DESC LIMIT 1
      ) sub ON true
      LEFT JOIN LATERAL (
        SELECT COUNT(*) as matched_count
        FROM freelancer_skills fs
        WHERE fs.freelancer_id = b.freelancer_id
          AND fs.skill_name = ANY(p.skills_required)
      ) skill_match ON true
      WHERE p.client_id = $1
    `;
    const values = [client_id];

    if (status) {
      query += ` AND b.status = $2`;
      values.push(status);
    }

    query += ` ORDER BY b.created_at DESC`;

    const result = await pool.query(query, values);
    console.log('[BidRepo.findByClientProjects] Query returned', result.rows.length, 'rows');
    return result.rows;
  }

  // Count bids placed this calendar month — used for free-plan enforcement
  static async countBidsThisMonth(freelancer_id) {
    const result = await pool.query(
      `SELECT COUNT(*) AS count
       FROM bids
       WHERE freelancer_id = $1
         AND created_at >= DATE_TRUNC('month', NOW())`,
      [freelancer_id]
    );
    return parseInt(result.rows[0].count, 10);
  }
}
