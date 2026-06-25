import { pool } from "../config/db.js";
import { ContentBlogPostRepo } from "../repositories/contentBlogPost.repo.js";
import { ProjectRepo } from "../repositories/project.repo.js";
import { FreelancerProfileRepo } from "../repositories/freelancerProfile.repo.js";
import { SeoRepo } from "../repositories/seo.repo.js";
import { AssessmentBadgeRepo } from "../repositories/assessmentBadge.repo.js";

function baseFrontendUrl() {
  return String(process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
}

export class PublicController {
  static async getFreelancerProfile(req, res) {
    return PublicController.getFreelancerProfileBy({ freelancerId: req.params.freelancer_id }, res);
  }

  static async getFreelancerProfileBySlug(req, res) {
    return PublicController.getFreelancerProfileBy({ slug: req.params.slug }, res);
  }

  static async getFreelancerProfileBy(criteria, res) {
    try {
      await AssessmentBadgeRepo.ensureTable();

      const { freelancerId, slug } = criteria;

      // Get basic account info
      const accountQuery = slug
        ? `
          SELECT 
            user_id,
            user_name,
            user_email,
            user_type,
            created_date
          FROM accounts
          WHERE user_id = (
            SELECT fp.freelancer_id
            FROM freelancer_profiles fp
            WHERE fp.slug = $1
            LIMIT 1
          ) AND user_type = 'freelancer'
        `
        : `
          SELECT 
            user_id,
            user_name,
            user_email,
            user_type,
            created_date
          FROM accounts
          WHERE user_id = $1 AND user_type = 'freelancer'
        `;
      const accountResult = await pool.query(accountQuery, [slug || freelancerId]);
      
      if (accountResult.rows.length === 0) {
        return res.status(404).json({ error: "Freelancer not found" });
      }

      const account = accountResult.rows[0];

      // Get freelancer profile
      const profileQuery = `
        SELECT 
          profile_id,
          freelancer_id,
          title,
          bio,
          slug,
          meta_title,
          meta_description,
          schema_json,
          hourly_rate,
          availability,
          profile_picture,
          cover_image,
          location,
          timezone,
          total_earnings,
          total_projects_completed,
          success_rate,
          response_time,
          rating,
          total_reviews,
          profile_views,
          created_at,
          updated_at
        FROM freelancer_profiles
        WHERE ${slug ? "slug = $1" : "freelancer_id = $1"}
      `;
      const profileResult = await pool.query(profileQuery, [slug || freelancerId]);
      const profile = profileResult.rows[0] || null;
      const resolvedFreelancerId = profile?.freelancer_id || account.user_id;

      // Get portfolios (with error handling)
      let portfolioResult;
      try {
        const portfolioQuery = `
          SELECT 
            portfolio_id,
            title,
            description,
            images,
            project_link,
            skills_used,
            completion_date,
            is_featured,
            views
          FROM portfolios
          WHERE freelancer_id = $1
          ORDER BY is_featured DESC, completion_date DESC
        `;
        portfolioResult = await pool.query(portfolioQuery, [resolvedFreelancerId]);
      } catch (error) {
        console.error("Portfolio query failed:", error.message);
        portfolioResult = { rows: [] };
      }

      // Get skills (with error handling)
      let skillsResult;
      try {
        const skillsQuery = `
          SELECT 
            skill_id,
            skill_name,
            proficiency_level,
            years_experience,
            is_verified
          FROM freelancer_skills
          WHERE freelancer_id = $1
          ORDER BY years_experience DESC, proficiency_level DESC
        `;
        skillsResult = await pool.query(skillsQuery, [resolvedFreelancerId]);
      } catch (error) {
        console.error("Skills query failed:", error.message);
        skillsResult = { rows: [] };
      }

      // Get education (with error handling)
      let educationResult;
      try {
        const educationQuery = `
          SELECT 
            education_id,
            institution_name,
            degree,
            field_of_study,
            start_date,
            end_date,
            is_current,
            description
          FROM freelancer_education
          WHERE freelancer_id = $1
          ORDER BY start_date DESC
        `;
        educationResult = await pool.query(educationQuery, [resolvedFreelancerId]);
      } catch (error) {
        console.error("Education query failed:", error.message);
        educationResult = { rows: [] };
      }

      // Get work experience - check both tables
      let workExperienceResult;
      try {
        const workExpQuery = `
          SELECT 
            experience_id,
            company_name,
            position as job_title,
            employment_type,
            location,
            start_date,
            end_date,
            is_current,
            description,
            skills_used
          FROM freelancer_work_experience
          WHERE freelancer_id = $1
          ORDER BY start_date DESC
        `;
        workExperienceResult = await pool.query(workExpQuery, [resolvedFreelancerId]);
      } catch (error) {
        // Try the alternative table name
        const workExpQueryAlt = `
          SELECT 
            experience_id,
            company_name,
            job_title,
            location,
            start_date,
            end_date,
            is_current,
            description,
            skills_used
          FROM work_experience
          WHERE freelancer_id = $1
          ORDER BY start_date DESC
        `;
        workExperienceResult = await pool.query(workExpQueryAlt, [resolvedFreelancerId]);
      }

      // Get certifications (with error handling)
      let certificationsResult;
      try {
        const certificationsQuery = `
          SELECT 
            cert_id,
            title,
            issuing_organization,
            issue_date,
            expiry_date,
            credential_id,
            credential_url,
            is_verified
          FROM certifications
          WHERE freelancer_id = $1
          ORDER BY issue_date DESC
        `;
        certificationsResult = await pool.query(certificationsQuery, [resolvedFreelancerId]);
      } catch (error) {
        console.error("Certifications query failed:", error.message);
        certificationsResult = { rows: [] };
      }

      // Get languages (with error handling)
      let languagesResult;
      try {
        const languagesQuery = `
          SELECT 
            lang_id,
            language_name,
            proficiency_level
          FROM freelancer_languages
          WHERE freelancer_id = $1
        `;
        languagesResult = await pool.query(languagesQuery, [resolvedFreelancerId]);
      } catch (error) {
        console.error("Languages query failed:", error.message);
        languagesResult = { rows: [] };
      }

      // Get reviews (with error handling)
      let reviewsResult;
      try {
        const reviewsQuery = `
          SELECT 
            r.review_id,
            r.rating,
            r.review_text as comment,
            r.created_at,
            a.user_name as client_name
          FROM reviews r
          LEFT JOIN accounts a ON r.reviewer_id = a.user_id
          WHERE r.reviewee_id = $1
          ORDER BY r.created_at DESC
          LIMIT 10
        `;
        reviewsResult = await pool.query(reviewsQuery, [resolvedFreelancerId]);
      } catch (error) {
        console.error("Reviews query failed:", error.message);
        reviewsResult = { rows: [] };
      }

      // Get trust signals from assessments/certificates/top 10%
      let trustSignals = {
        is_top_ten_percent: false,
        passed_assessments: 0,
        best_assessment_score: 0,
        skill_assessment_certificates: 0,
        trusted: false,
      };

      try {
        const trustQuery = `
          SELECT
            COALESCE(fab.is_top_ten_percent, FALSE) AS is_top_ten_percent,
            COALESCE(aa_stats.passed_assessments, 0)::int AS passed_assessments,
            COALESCE(aa_stats.best_assessment_score, 0)::numeric AS best_assessment_score,
            COALESCE(cert_stats.skill_assessment_certificates, 0)::int AS skill_assessment_certificates
          FROM accounts a
          LEFT JOIN freelancer_assessment_badges fab ON fab.freelancer_id = a.user_id
          LEFT JOIN LATERAL (
            SELECT
              COUNT(*) FILTER (WHERE aa.status = 'passed') AS passed_assessments,
              MAX(aa.percentage) FILTER (WHERE aa.status = 'passed') AS best_assessment_score
            FROM assessment_attempts aa
            WHERE aa.freelancer_id = a.user_id
          ) aa_stats ON TRUE
          LEFT JOIN LATERAL (
            SELECT COUNT(*) AS skill_assessment_certificates
            FROM certifications c
            WHERE c.freelancer_id = a.user_id
              AND (
                LOWER(COALESCE(c.issuing_organization, '')) LIKE '%freeio skill assessment%'
                OR LOWER(COALESCE(c.title, '')) LIKE '%skill assessment certificate%'
              )
          ) cert_stats ON TRUE
          WHERE a.user_id = $1
          LIMIT 1
        `;
        const trustResult = await pool.query(trustQuery, [resolvedFreelancerId]);
        if (trustResult.rows[0]) {
          const row = trustResult.rows[0];
          trustSignals = {
            is_top_ten_percent: Boolean(row.is_top_ten_percent),
            passed_assessments: Number(row.passed_assessments || 0),
            best_assessment_score: Number(row.best_assessment_score || 0),
            skill_assessment_certificates: Number(row.skill_assessment_certificates || 0),
            trusted:
              Boolean(row.is_top_ten_percent) ||
              Number(row.passed_assessments || 0) > 0 ||
              Number(row.skill_assessment_certificates || 0) > 0,
          };
        }
      } catch (error) {
        console.error("Trust signals query failed:", error.message);
      }

      // Return complete profile
      return res.status(200).json({
        account: {
          user_id: account.user_id,
          user_name: account.user_name,
          member_since: account.created_date
        },
        profile: profile,
        portfolio: portfolioResult.rows,
        skills: skillsResult.rows,
        education: educationResult.rows,
        work_experience: workExperienceResult.rows,
        certifications: certificationsResult.rows,
        languages: languagesResult.rows,
        reviews: reviewsResult.rows,
        trust_signals: trustSignals,
      });
    } catch (error) {
      console.error("[PublicController.getFreelancerProfile]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getProjectBySlug(req, res) {
    try {
      const param = req.params.slug;
      const isNumeric = /^\d+$/.test(param);
      const whereClause = isNumeric ? "p.project_id = $1 OR p.slug = $1" : "p.slug = $1";

      const result = await pool.query(
        `SELECT p.*, 
            a.user_name as client_name,
            a.user_email as client_email,
            a.first_name as client_first_name,
            a.last_name as client_last_name
         FROM projects p
         LEFT JOIN accounts a ON p.client_id = a.user_id
         WHERE ${whereClause}
         LIMIT 1`,
        [param]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Project not found" });
      }

      return res.status(200).json(result.rows[0]);
    } catch (error) {
      console.error("[PublicController.getProjectBySlug]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBlogBySlug(req, res) {
    try {
      const result = await pool.query(
        `SELECT * FROM content_blog_posts WHERE slug = $1 LIMIT 1`,
        [req.params.slug]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      return res.status(200).json(result.rows[0]);
    } catch (error) {
      console.error("[PublicController.getBlogBySlug]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getSitemapXml(req, res) {
    try {
      const settings = await SeoRepo.getSettings();
      if (settings && settings.sitemap_enabled === false) {
        return res.status(404).send("Sitemap disabled");
      }

      const [projects, profiles, blogs, cmsPages] = await Promise.all([
        ProjectRepo.findPublicForSitemap(),
        FreelancerProfileRepo.findPublicForSitemap(),
        ContentBlogPostRepo.findPublished(),
        pool.query(`SELECT page_id, slug, updated_at FROM content_cms_pages WHERE slug IS NOT NULL AND status = 'published'`),
      ]);

      const urls = [
        ...projects.map((item) => ({ loc: `${baseFrontendUrl()}/project-single/${item.slug}`, lastmod: item.updated_at || item.created_at })),
        ...profiles.map((item) => ({ loc: `${baseFrontendUrl()}/freelancers/${item.slug}`, lastmod: item.updated_at })),
        ...blogs.filter((item) => item.slug).map((item) => ({ loc: `${baseFrontendUrl()}/blog-single/${item.slug}`, lastmod: item.updated_at || item.created_at })),
        ...cmsPages.rows.map((item) => ({ loc: `${baseFrontendUrl()}/pages/${item.slug}`, lastmod: item.updated_at })),
      ];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map(
          (url) => `  <url><loc>${url.loc}</loc><lastmod>${new Date(url.lastmod || Date.now()).toISOString()}</lastmod></url>`
        )
        .join("\n")}\n</urlset>`;

      res.setHeader("Content-Type", "application/xml");
      return res.status(200).send(xml);
    } catch (error) {
      console.error("[PublicController.getSitemapXml]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getRobotsTxt(req, res) {
    try {
      const settings = await SeoRepo.getSettings();
      if (settings && settings.robots_enabled === false) {
        res.setHeader("Content-Type", "text/plain");
        return res.status(200).send("User-agent: *\nDisallow: /");
      }

      const fallback = `User-agent: *\nAllow: /\nSitemap: ${baseFrontendUrl()}/sitemap.xml`;
      const robotsText = String(settings?.robots_txt || fallback).replace(/\{\{FRONTEND_URL\}\}/g, baseFrontendUrl());
      res.setHeader("Content-Type", "text/plain");
      return res.status(200).send(robotsText);
    } catch (error) {
      console.error("[PublicController.getRobotsTxt]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
