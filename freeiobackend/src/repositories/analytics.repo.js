import { pool } from "../config/db.js";

export class AnalyticsRepo {
  // Dashboard overview stats
  static async getFreelancerOverview(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        (SELECT COUNT(*) FROM bids WHERE freelancer_id = $1 AND status = 'pending') as active_bids,
        (SELECT COUNT(*) FROM projects WHERE freelancer_id = $1 AND status = 'in_progress') as active_projects,
        (SELECT COUNT(*) FROM projects WHERE freelancer_id = $1 AND status = 'completed') as completed_projects,
        (SELECT COALESCE(available_balance, 0) FROM wallets WHERE freelancer_id = $1) as available_balance,
        (SELECT COALESCE(pending_balance, 0) FROM wallets WHERE freelancer_id = $1) as pending_balance,
        (SELECT COALESCE(total_earned, 0) FROM wallets WHERE freelancer_id = $1) as total_earned,
        (SELECT COALESCE(rating, 0) FROM freelancer_profiles WHERE freelancer_id = $1) as rating,
        (SELECT COALESCE(total_reviews, 0) FROM freelancer_profiles WHERE freelancer_id = $1) as total_reviews,
        (SELECT COALESCE(profile_completion_percentage, 0) FROM freelancer_profiles WHERE freelancer_id = $1) as profile_completion
      `,
      [freelancer_id]
    );
    return result.rows[0];
  }

  // Bid analytics
  static async getBidAnalytics(freelancer_id, days = 30) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_bids,
        COUNT(*) FILTER (WHERE status = 'accepted') as won_bids,
        COUNT(*) FILTER (WHERE status = 'rejected') as lost_bids,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_bids,
        AVG(amount) as avg_bid_amount,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '${days} days') as recent_bids
       FROM bids
       WHERE freelancer_id = $1`,
      [freelancer_id]
    );
    return result.rows[0];
  }

  // Earnings analytics
  static async getEarningsAnalytics(freelancer_id, period = 'monthly') {
    let dateFormat = 'YYYY-MM';
    let interval = '12 months';

    if (period === 'weekly') {
      dateFormat = 'YYYY-WW';
      interval = '12 weeks';
    } else if (period === 'daily') {
      dateFormat = 'YYYY-MM-DD';
      interval = '30 days';
    }

    const result = await pool.query(
      `SELECT 
        TO_CHAR(created_at, $2) as period,
        COUNT(*) as project_count,
        SUM(amount) as total_earned
       FROM transactions t
       JOIN wallets w ON t.wallet_id = w.wallet_id
       WHERE w.freelancer_id = $1 
         AND t.type = 'credit' 
         AND t.status = 'completed'
         AND t.created_at >= NOW() - INTERVAL '${interval}'
       GROUP BY period
       ORDER BY period DESC`,
      [freelancer_id, dateFormat]
    );
    return result.rows;
  }

  // Category revenue breakdown
  static async getCategoryRevenue(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        p.category,
        COUNT(*) as project_count,
        SUM(COALESCE(p.fixed_budget, p.budget_max, 0)) as total_revenue
       FROM projects p
       WHERE p.freelancer_id = $1 AND p.status = 'completed'
       GROUP BY p.category
       ORDER BY total_revenue DESC`,
      [freelancer_id]
    );
    return result.rows;
  }

  // Rating trends
  static async getRatingTrends(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_reviews,
        AVG(rating) as average_rating,
        COUNT(*) FILTER (WHERE rating = 5) as five_star,
        COUNT(*) FILTER (WHERE rating = 4) as four_star,
        COUNT(*) FILTER (WHERE rating = 3) as three_star,
        COUNT(*) FILTER (WHERE rating = 2) as two_star,
        COUNT(*) FILTER (WHERE rating = 1) as one_star,
        AVG(communication_rating) as avg_communication,
        AVG(quality_rating) as avg_quality,
        AVG(professionalism_rating) as avg_professionalism
       FROM reviews
       WHERE reviewee_id = $1`,
      [freelancer_id]
    );
    return result.rows[0];
  }

  // Subscription usage analytics
  static async getSubscriptionUsage(freelancer_id) {
    const result = await pool.query(
      `SELECT 
        plan_name,
        plan_type,
        bid_credits,
        used_bid_credits,
        (bid_credits - used_bid_credits) as remaining_credits,
        ROUND((used_bid_credits::numeric / NULLIF(bid_credits, 0) * 100), 2) as usage_percentage,
        start_date,
        end_date,
        EXTRACT(DAY FROM (end_date - NOW())) as days_remaining
       FROM subscriptions
       WHERE freelancer_id = $1 AND status = 'active'
       ORDER BY created_at DESC
       LIMIT 1`,
      [freelancer_id]
    );
    return result.rows[0] || null;
  }

  // Track event
  static async trackEvent(freelancer_id, event_type, event_data = {}) {
    const result = await pool.query(
      `INSERT INTO analytics_events (freelancer_id, event_type, event_data)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [freelancer_id, event_type, JSON.stringify(event_data)]
    );
    return result.rows[0];
  }

  // Recent activities
  static async getRecentActivities(freelancer_id, limit = 10) {
      const result = await pool.query(
        `
        SELECT * FROM (
     SELECT 'bid' as type, bid_id as id, bids.created_at as created_at,
       json_build_object('project_id', project_id, 'amount', amount, 'status', status) as data
     FROM bids
     WHERE freelancer_id = $1

     UNION ALL

     SELECT 'project' as type, project_id as id, projects.updated_at as created_at,
       json_build_object('title', title, 'status', status) as data
     FROM projects
     WHERE freelancer_id = $1

     UNION ALL

     SELECT 'transaction' as type, transaction_id as id, t.created_at as created_at,
       json_build_object('type', t.type, 'amount', t.amount, 'status', t.status) as data
     FROM transactions t
     JOIN wallets w ON t.wallet_id = w.wallet_id
     WHERE w.freelancer_id = $1
        ) as activities
        ORDER BY activities.created_at DESC
        LIMIT $2
        `,
        [freelancer_id, limit]
      );

      return result.rows;
  }

  // Profile views over time
  static async getProfileViewsTrend(freelancer_id, days = 30) {
    const result = await pool.query(
      `SELECT 
        profile_views,
        created_at,
        updated_at
       FROM freelancer_profiles
       WHERE freelancer_id = $1`,
      [freelancer_id]
    );
    return result.rows[0] || { profile_views: 0 };
  }
}
