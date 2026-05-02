import { pool } from "../config/db.js";
import { AssessmentBadgeRepo } from "./assessmentBadge.repo.js";

export class FreelancerBrowseRepo {
  /**
   * Browse all registered freelancers for client-side listing.
   * Filters:
   * - search: matches name/title/skills (case-insensitive)
   * - category: matches an exact skill_name
   */
  static async browseFreelancers({ search = null, category = null } = {}, limit = 50, offset = 0) {
    await AssessmentBadgeRepo.ensureTable();

    const safeLimit = Number.isFinite(Number(limit)) ? Math.min(Math.max(parseInt(limit, 10), 1), 200) : 50;
    const safeOffset = Number.isFinite(Number(offset)) ? Math.max(parseInt(offset, 10), 0) : 0;

    const normalizedSearch = search && String(search).trim() ? String(search).trim() : null;
    const normalizedCategory = category && String(category).trim() ? String(category).trim() : null;

    const baseWhere = `
      WHERE a.user_type = 'freelancer'
        AND (
          $3::text IS NULL
          OR a.user_name ILIKE '%' || $3 || '%'
          OR a.first_name ILIKE '%' || $3 || '%'
          OR a.last_name ILIKE '%' || $3 || '%'
          OR fp.title ILIKE '%' || $3 || '%'
          OR EXISTS (
            SELECT 1
            FROM freelancer_skills fs2
            WHERE fs2.freelancer_id = a.user_id
              AND fs2.skill_name ILIKE '%' || $3 || '%'
          )
        )
        AND (
          $4::text IS NULL
          OR EXISTS (
            SELECT 1
            FROM freelancer_skills fs3
            WHERE fs3.freelancer_id = a.user_id
              AND fs3.skill_name = $4
          )
        )
    `;

    const groupBy = `
      GROUP BY
        a.user_id,
        a.user_name,
        a.first_name,
        a.last_name,
        fp.title,
        fp.rating,
        fp.hourly_rate,
        fp.location,
        fp.profile_picture,
        fab.is_top_ten_percent,
        assessment_stats.passed_assessments,
        assessment_stats.best_assessment_score,
        cert_stats.skill_certificates
    `;

    const orderAndPaging = `
      ORDER BY COALESCE(fp.rating, 0) DESC, a.created_date DESC
      LIMIT $1 OFFSET $2
    `;

    const query = `
      SELECT
        a.user_id AS id,
        COALESCE(NULLIF(TRIM(CONCAT_WS(' ', a.first_name, a.last_name)), ''), a.user_name) AS name,
        COALESCE(fp.title, 'Freelancer') AS title,
        COALESCE(fp.rating, 0) AS rating,
        COALESCE(fp.hourly_rate, 0) AS price,
        COALESCE(fp.location, '') AS location,
        fp.profile_picture AS image,
        COALESCE(fab.is_top_ten_percent, FALSE) AS is_top_ten_percent,
        COALESCE(assessment_stats.passed_assessments, 0)::int AS passed_assessments,
        COALESCE(assessment_stats.best_assessment_score, 0)::numeric AS best_assessment_score,
        COALESCE(cert_stats.skill_certificates, 0)::int AS skill_certificates,
        COALESCE(
          ARRAY_REMOVE(ARRAY_AGG(DISTINCT fs.skill_name), NULL),
          ARRAY[]::text[]
        ) AS skills
      FROM accounts a
      LEFT JOIN freelancer_profiles fp ON fp.freelancer_id = a.user_id
      LEFT JOIN freelancer_skills fs ON fs.freelancer_id = a.user_id
      LEFT JOIN freelancer_assessment_badges fab ON fab.freelancer_id = a.user_id
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*) FILTER (WHERE aa.status = 'passed') AS passed_assessments,
          MAX(aa.percentage) FILTER (WHERE aa.status = 'passed') AS best_assessment_score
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
      ${baseWhere}
      ${groupBy}
      ${orderAndPaging};
    `;

    const result = await pool.query(query, [safeLimit, safeOffset, normalizedSearch, normalizedCategory]);
    return result.rows;
  }
}
