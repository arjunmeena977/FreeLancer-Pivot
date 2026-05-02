import { pool } from "../config/db.js";

export class ClientAnalyticsRepo {
  // Project overview stats for a client
  static async getProjectOverview(client_id) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_projects,
        COUNT(*) FILTER (WHERE status = 'open') as open_projects,
        COUNT(*) FILTER (WHERE status = 'in_progress') as in_progress_projects,
        COUNT(*) FILTER (WHERE status = 'completed') as completed_projects,
        COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_projects,
        COUNT(*) FILTER (WHERE freelancer_id IS NOT NULL) as hired_projects,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as projects_last_30_days
      FROM projects
      WHERE client_id = $1`,
      [client_id]
    );
    return result.rows[0];
  }

  // Spending overview for a client
  static async getSpendingOverview(client_id) {
    const result = await pool.query(
      `SELECT 
        COALESCE(SUM(CASE 
          WHEN budget_type = 'fixed' THEN fixed_budget
          ELSE budget_max
        END) FILTER (WHERE status = 'completed'), 0) as total_spent,
        COALESCE(SUM(CASE 
          WHEN budget_type = 'fixed' THEN fixed_budget
          ELSE budget_max
        END) FILTER (WHERE status = 'in_progress'), 0) as in_progress_budget,
        COALESCE(AVG(CASE 
          WHEN budget_type = 'fixed' THEN fixed_budget
          ELSE budget_max
        END) FILTER (WHERE status IN ('completed', 'in_progress')), 0) as avg_project_cost
      FROM projects
      WHERE client_id = $1`,
      [client_id]
    );
    return result.rows[0];
  }

  // Monthly spending trend
  static async getSpendingTrend(client_id, months = 12) {
    const result = await pool.query(
      `SELECT 
        TO_CHAR(created_at, 'YYYY-MM') as month,
        COUNT(*) as project_count,
        COALESCE(SUM(CASE 
          WHEN budget_type = 'fixed' THEN fixed_budget
          ELSE budget_max
        END), 0) as total_budget
      FROM projects
      WHERE client_id = $1 
        AND status IN ('completed', 'in_progress')
        AND created_at >= NOW() - INTERVAL '${months} months'
      GROUP BY month
      ORDER BY month ASC`,
      [client_id]
    );
    return result.rows;
  }

  // Spending by category
  static async getSpendingByCategory(client_id) {
    const result = await pool.query(
      `SELECT 
        COALESCE(category, 'Uncategorized') as category,
        COUNT(*) as project_count,
        COALESCE(SUM(CASE 
          WHEN budget_type = 'fixed' THEN fixed_budget
          ELSE budget_max
        END), 0) as total_spent
      FROM projects
      WHERE client_id = $1 AND status IN ('completed', 'in_progress')
      GROUP BY category
      ORDER BY total_spent DESC`,
      [client_id]
    );
    return result.rows;
  }

  // Milestone status tracker across all client projects
  static async getMilestoneOverview(client_id) {
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_milestones,
        COUNT(*) FILTER (WHERE m.status = 'pending') as pending,
        COUNT(*) FILTER (WHERE m.status = 'in_progress') as in_progress,
        COUNT(*) FILTER (WHERE m.status = 'completed') as completed,
        COUNT(*) FILTER (WHERE m.status = 'approved') as approved,
        COUNT(*) FILTER (WHERE m.status = 'disputed') as disputed,
        COALESCE(SUM(m.amount), 0) as total_amount,
        COALESCE(SUM(m.amount) FILTER (WHERE m.status = 'approved'), 0) as approved_amount,
        COALESCE(SUM(m.amount) FILTER (WHERE m.status = 'completed'), 0) as completed_amount,
        COALESCE(SUM(m.amount) FILTER (WHERE m.status = 'pending'), 0) as pending_amount,
        COALESCE(SUM(m.amount) FILTER (WHERE m.status = 'in_progress'), 0) as in_progress_amount
      FROM milestones m
      JOIN projects p ON m.project_id = p.project_id
      WHERE p.client_id = $1`,
      [client_id]
    );
    return result.rows[0];
  }

  // Milestones grouped by project
  static async getMilestonesByProject(client_id) {
    const result = await pool.query(
      `SELECT 
        p.project_id,
        p.title as project_title,
        p.status as project_status,
        COUNT(m.milestone_id) as total_milestones,
        COUNT(m.milestone_id) FILTER (WHERE m.status IN ('completed', 'approved')) as completed_milestones,
        COALESCE(SUM(m.amount), 0) as total_amount,
        COALESCE(SUM(m.amount) FILTER (WHERE m.status = 'approved'), 0) as approved_amount
      FROM projects p
      LEFT JOIN milestones m ON p.project_id = m.project_id
      WHERE p.client_id = $1 AND p.status IN ('in_progress', 'completed')
      GROUP BY p.project_id, p.title, p.status
      HAVING COUNT(m.milestone_id) > 0
      ORDER BY p.created_at DESC
      LIMIT 10`,
      [client_id]
    );
    return result.rows;
  }

  // Freelancer performance ratings for hired freelancers
  static async getFreelancerPerformance(client_id) {
    const result = await pool.query(
      `SELECT 
        a.user_id as freelancer_id,
        a.user_name as freelancer_name,
        fp.profile_picture,
        fp.title as freelancer_title,
        COUNT(DISTINCT p.project_id) as projects_completed,
        COUNT(DISTINCT p.project_id) FILTER (WHERE p.status = 'completed') as completed_count,
        COUNT(DISTINCT p.project_id) FILTER (WHERE p.status = 'in_progress') as active_count,
        COALESCE(AVG(r.rating), 0) as avg_rating,
        COALESCE(AVG(r.communication_rating), 0) as avg_communication,
        COALESCE(AVG(r.quality_rating), 0) as avg_quality,
        COALESCE(AVG(r.professionalism_rating), 0) as avg_professionalism,
        COUNT(r.review_id) as total_reviews,
        COUNT(DISTINCT p.project_id) FILTER (
          WHERE p.status = 'completed' AND p.completed_at <= p.deadline
        ) as on_time_count
      FROM projects p
      JOIN accounts a ON p.freelancer_id = a.user_id
      LEFT JOIN freelancer_profiles fp ON a.user_id = fp.freelancer_id
      LEFT JOIN reviews r ON r.project_id = p.project_id AND r.reviewee_id = a.user_id
      WHERE p.client_id = $1 AND p.freelancer_id IS NOT NULL
      GROUP BY a.user_id, a.user_name, fp.profile_picture, fp.title
      ORDER BY projects_completed DESC`,
      [client_id]
    );
    return result.rows;
  }
}
