import { pool } from "../config/db.js";
import { AssessmentBadgeRepo } from "./assessmentBadge.repo.js";

export class AdminAnalyticsRepo {
  // ─── User Stats ───────────────────────────────────────────
  static async getUserCounts() {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE user_type = 'freelancer')::int AS freelancers,
        COUNT(*) FILTER (WHERE user_type = 'client')::int    AS employers,
        COUNT(*)::int                                         AS total
      FROM accounts
      WHERE user_type IN ('freelancer', 'client')
    `);
    return rows[0];
  }

  // ─── Project Stats ────────────────────────────────────────
  static async getProjectCounts() {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*)::int                                                AS total,
        COUNT(*) FILTER (WHERE status = 'open')::int                 AS posted,
        COUNT(*) FILTER (WHERE status = 'in_progress')::int          AS in_progress,
        COUNT(*) FILTER (WHERE status = 'completed')::int            AS completed,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int            AS cancelled,
        COUNT(*) FILTER (WHERE status = 'disputed')::int             AS disputed
      FROM projects
    `);
    return rows[0];
  }

  // ─── Escrow & Commission ──────────────────────────────────
  static async getEscrowAndCommissions() {
    const { rows } = await pool.query(`
      SELECT
        COALESCE(SUM(held_balance), 0)::numeric      AS total_escrow_held,
        COALESCE(SUM(pending_balance), 0)::numeric   AS total_escrow_pending,
        COALESCE(SUM(available_balance), 0)::numeric  AS total_available
      FROM wallets
    `);
    const wallet = rows[0];

    const { rows: txRows } = await pool.query(`
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE type = 'credit' AND status = 'completed'), 0)::numeric AS total_credits,
        COALESCE(SUM(amount) FILTER (WHERE type = 'release' AND status = 'completed'), 0)::numeric AS total_released
      FROM transactions
    `);
    const tx = txRows[0];

    return {
      escrow_held: Number(wallet.total_escrow_held),
      escrow_pending: Number(wallet.total_escrow_pending),
      total_available: Number(wallet.total_available),
      total_platform_revenue: Number(tx.total_credits),
      total_released_to_freelancers: Number(tx.total_released),
      estimated_commission: Number(tx.total_credits) - Number(tx.total_released),
    };
  }

  // ─── Revenue by Month ─────────────────────────────────────
  static async getRevenueByMonth() {
    const { rows } = await pool.query(`
      SELECT
        TO_CHAR(created_at, 'YYYY-MM') AS month,
        COALESCE(SUM(amount), 0)::numeric AS revenue,
        COUNT(*)::int AS transaction_count
      FROM transactions
      WHERE type IN ('credit', 'release') AND status = 'completed'
        AND created_at >= NOW() - INTERVAL '12 months'
      GROUP BY TO_CHAR(created_at, 'YYYY-MM')
      ORDER BY month ASC
    `);
    return rows.map((r) => ({
      month: r.month,
      revenue: Number(r.revenue),
      transaction_count: r.transaction_count,
    }));
  }

  // ─── Revenue by Category ──────────────────────────────────
  static async getRevenueByCategory() {
    const { rows } = await pool.query(`
      SELECT
        COALESCE(p.category, 'Uncategorized') AS category,
        COALESCE(SUM(t.amount), 0)::numeric   AS revenue,
        COUNT(DISTINCT p.project_id)::int      AS project_count
      FROM transactions t
      JOIN wallets w ON t.wallet_id = w.wallet_id
      JOIN projects p ON t.project_id = p.project_id
      WHERE t.type IN ('credit', 'release') AND t.status = 'completed'
      GROUP BY p.category
      ORDER BY revenue DESC
      LIMIT 20
    `);
    return rows.map((r) => ({
      category: r.category,
      revenue: Number(r.revenue),
      project_count: r.project_count,
    }));
  }

  // ─── Subscription Stats ───────────────────────────────────
  static async getSubscriptionStats() {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*)::int                                              AS total,
        COUNT(*) FILTER (WHERE status = 'active')::int             AS active,
        COUNT(*) FILTER (WHERE status = 'expired')::int            AS expired,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int          AS cancelled,
        COUNT(*) FILTER (WHERE status = 'suspended')::int          AS suspended,
        COUNT(*) FILTER (WHERE auto_renew = true AND status = 'active')::int AS auto_renew_active
      FROM subscriptions
    `);
    return rows[0];
  }

  static async getSubscriptionsByPlan() {
    const { rows } = await pool.query(`
      SELECT
        plan_type,
        COUNT(*)::int AS count,
        COUNT(*) FILTER (WHERE status = 'active')::int AS active_count
      FROM subscriptions
      GROUP BY plan_type
      ORDER BY count DESC
    `);
    return rows;
  }

  // ─── Top Categories ───────────────────────────────────────
  static async getTopCategories() {
    const { rows } = await pool.query(`
      SELECT
        COALESCE(p.category, 'Uncategorized') AS category,
        COUNT(DISTINCT p.project_id)::int      AS project_count,
        COUNT(DISTINCT b.bid_id)::int          AS bid_count,
        COALESCE(SUM(
          CASE WHEN t.type IN ('credit','release') AND t.status = 'completed'
               THEN t.amount ELSE 0 END
        ), 0)::numeric AS earnings
      FROM projects p
      LEFT JOIN bids b ON b.project_id = p.project_id
      LEFT JOIN transactions t ON t.project_id = p.project_id
      GROUP BY p.category
      ORDER BY earnings DESC
      LIMIT 10
    `);
    return rows.map((r) => ({
      category: r.category,
      project_count: r.project_count,
      bid_count: r.bid_count,
      earnings: Number(r.earnings),
    }));
  }

  // ─── Country-Based User Data ──────────────────────────────
  static async getUsersByCountry() {
    const { rows } = await pool.query(`
      SELECT
        COALESCE(loc.country, 'Unknown') AS country,
        COUNT(*)::int AS user_count,
        COUNT(*) FILTER (WHERE a.user_type = 'freelancer')::int AS freelancers,
        COUNT(*) FILTER (WHERE a.user_type = 'client')::int     AS employers
      FROM accounts a
      LEFT JOIN (
        SELECT freelancer_id AS user_id, location AS country FROM freelancer_profiles
        UNION ALL
        SELECT client_id AS user_id, location AS country FROM client_profiles
      ) loc ON loc.user_id = a.user_id
      WHERE a.user_type IN ('freelancer', 'client')
      GROUP BY loc.country
      ORDER BY user_count DESC
      LIMIT 30
    `);
    return rows;
  }

  // ─── Dispute Metrics ──────────────────────────────────────
  static async getDisputeMetrics() {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*)::int                                                   AS total,
        COUNT(*) FILTER (WHERE status = 'open')::int                    AS open,
        COUNT(*) FILTER (WHERE status = 'under_review')::int            AS under_review,
        COUNT(*) FILTER (WHERE status = 'resolved')::int                AS resolved,
        COUNT(*) FILTER (WHERE status = 'closed')::int                  AS closed,
        COALESCE(SUM(amount_disputed), 0)::numeric                      AS total_amount_disputed,
        COALESCE(
          SUM(amount_disputed) FILTER (WHERE status IN ('resolved','closed')), 0
        )::numeric                                                      AS amount_resolved
      FROM disputes
    `);
    const d = rows[0];

    const { rows: winRows } = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE resolved_in_favor_of = freelancer_id)::int AS freelancer_wins,
        COUNT(*) FILTER (WHERE resolved_in_favor_of = client_id)::int     AS client_wins,
        COUNT(*) FILTER (WHERE resolved_in_favor_of IS NOT NULL)::int     AS total_resolved_with_winner
      FROM disputes
      WHERE status IN ('resolved', 'closed') AND resolved_in_favor_of IS NOT NULL
    `);
    const w = winRows[0];

    return {
      total: d.total,
      open: d.open,
      under_review: d.under_review,
      resolved: d.resolved,
      closed: d.closed,
      total_amount_disputed: Number(d.total_amount_disputed),
      amount_resolved: Number(d.amount_resolved),
      freelancer_wins: w.freelancer_wins,
      client_wins: w.client_wins,
      total_resolved_with_winner: w.total_resolved_with_winner,
      freelancer_win_rate:
        w.total_resolved_with_winner > 0
          ? Math.round((w.freelancer_wins / w.total_resolved_with_winner) * 100)
          : 0,
      client_win_rate:
        w.total_resolved_with_winner > 0
          ? Math.round((w.client_wins / w.total_resolved_with_winner) * 100)
          : 0,
    };
  }

  static async getAssessmentFreelancers({ search = null, limit = 50, offset = 0 } = {}) {
    await AssessmentBadgeRepo.ensureTable();

    const safeLimit = Number.isFinite(Number(limit)) ? Math.min(Math.max(parseInt(limit, 10), 1), 200) : 50;
    const safeOffset = Number.isFinite(Number(offset)) ? Math.max(parseInt(offset, 10), 0) : 0;
    const normalizedSearch = search && String(search).trim() ? String(search).trim() : null;

    const { rows } = await pool.query(
      `
        SELECT
          a.user_id AS freelancer_id,
          COALESCE(NULLIF(TRIM(CONCAT_WS(' ', a.first_name, a.last_name)), ''), a.user_name) AS freelancer_name,
          COALESCE(fp.title, 'Freelancer') AS freelancer_title,
          COALESCE(fp.rating, 0)::numeric AS rating,
          COALESCE(fp.hourly_rate, 0)::numeric AS hourly_rate,
          COALESCE(fab.is_top_ten_percent, FALSE) AS is_top_ten_percent,
          fab.marked_at AS top_ten_marked_at,
          COALESCE(assessment_stats.passed_assessments, 0)::int AS passed_assessments,
          COALESCE(assessment_stats.best_score, 0)::numeric AS best_assessment_score,
          COALESCE(assessment_stats.avg_score, 0)::numeric AS average_assessment_score,
          assessment_stats.latest_passed_at,
          COALESCE(cert_stats.skill_certificates, 0)::int AS skill_certificates,
          (COALESCE(assessment_stats.passed_assessments, 0) > 0 OR COALESCE(fab.is_top_ten_percent, FALSE)) AS trusted
        FROM accounts a
        LEFT JOIN freelancer_profiles fp ON fp.freelancer_id = a.user_id
        LEFT JOIN freelancer_assessment_badges fab ON fab.freelancer_id = a.user_id
        LEFT JOIN LATERAL (
          SELECT
            COUNT(*) FILTER (WHERE aa.status = 'passed') AS passed_assessments,
            MAX(aa.percentage) FILTER (WHERE aa.status = 'passed') AS best_score,
            ROUND(AVG(aa.percentage) FILTER (WHERE aa.status = 'passed'), 2) AS avg_score,
            MAX(aa.completed_at) FILTER (WHERE aa.status = 'passed') AS latest_passed_at
          FROM assessment_attempts aa
          WHERE aa.freelancer_id = a.user_id
        ) assessment_stats ON TRUE
        LEFT JOIN LATERAL (
          SELECT COUNT(*) AS skill_certificates
          FROM certifications c
          WHERE c.freelancer_id = a.user_id
            AND (
              LOWER(COALESCE(c.issuing_organization, '')) LIKE '%freeio skill assessment%'
              OR LOWER(COALESCE(c.title, '')) LIKE '%skill assessment certificate%'
            )
        ) cert_stats ON TRUE
        WHERE a.user_type = 'freelancer'
          AND (
            $1::text IS NULL
            OR a.user_name ILIKE '%' || $1 || '%'
            OR a.first_name ILIKE '%' || $1 || '%'
            OR a.last_name ILIKE '%' || $1 || '%'
            OR fp.title ILIKE '%' || $1 || '%'
          )
        ORDER BY
          COALESCE(fab.is_top_ten_percent, FALSE) DESC,
          COALESCE(assessment_stats.passed_assessments, 0) DESC,
          COALESCE(fp.rating, 0) DESC,
          a.created_date DESC
        LIMIT $2 OFFSET $3
      `,
      [normalizedSearch, safeLimit, safeOffset]
    );

    return rows.map((row) => ({
      ...row,
      rating: Number(row.rating || 0),
      hourly_rate: Number(row.hourly_rate || 0),
      best_assessment_score: Number(row.best_assessment_score || 0),
      average_assessment_score: Number(row.average_assessment_score || 0),
    }));
  }

  static async setFreelancerTopTenPercent(freelancerId, isTopTenPercent, markedBy) {
    const accountResult = await pool.query(
      `SELECT user_id FROM accounts WHERE user_id = $1 AND user_type = 'freelancer'`,
      [freelancerId]
    );

    if (accountResult.rows.length === 0) {
      return null;
    }

    return AssessmentBadgeRepo.setTopTenPercent(freelancerId, isTopTenPercent, markedBy);
  }
}
