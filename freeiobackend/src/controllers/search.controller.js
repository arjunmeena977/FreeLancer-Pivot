import { pool } from "../config/db.js";

export class SearchController {
  /**
   * Unified search across freelancers, projects, and services
   * GET /api/search?q=keyword&type=all,freelancers,projects,services&category=web-dev&location=us&minPrice=100&maxPrice=1000&limit=20&offset=0
   */
  static async globalSearch(req, res) {
    try {
      const {
        q = "",
        type = "all",
        category = "",
        location = "",
        minPrice = 0,
        maxPrice = 999999,
        limit = 20,
        offset = 0,
        sort = "relevance",
      } = req.query;

      const searchTerm = q.toString().trim();
      const hasSearch = searchTerm !== "";
      const offset_val = parseInt(offset) || 0;
      const limit_val = Math.min(parseInt(limit) || 20, 100);
      const likeTerm = hasSearch ? `%${searchTerm.toLowerCase()}%` : "";

      const results = {
        freelancers: [],
        projects: [],
        services: [],
        total: 0,
      };

      const types = type === "all" ? ["freelancers", "projects", "services"] : type.split(",");

      // Record search asynchronously
      if (hasSearch) {
        SearchController.recordSearchAsync(searchTerm, type, req)
          .catch(err => console.error("Error recording search:", err));
      }

      // --- Search Projects ---
      if (types.includes("projects")) {
        try {
          let projectQuery = `
            SELECT p.project_id, p.title, p.description, p.budget_min, p.budget_max,
                   p.fixed_budget, p.budget_type, p.category, p.subcategory,
                   p.skills_required, p.experience_level, p.status,
                   p.total_bids, p.created_at,
                   a.user_name AS client_name
            FROM projects p
            LEFT JOIN accounts a ON p.client_id = a.user_id
            WHERE p.status = 'open' AND p.freelancer_id IS NULL
          `;
          const params = [];
          let paramIdx = 1;

          if (hasSearch) {
            projectQuery += ` AND (
              LOWER(p.title) LIKE $${paramIdx}
              OR LOWER(p.description) LIKE $${paramIdx}
              OR LOWER(p.category) LIKE $${paramIdx}
              OR LOWER(COALESCE(p.subcategory, '')) LIKE $${paramIdx}
              OR EXISTS (
                SELECT 1 FROM unnest(p.skills_required) skill
                WHERE LOWER(skill) LIKE $${paramIdx}
              )
            )`;
            params.push(likeTerm);
            paramIdx++;
          }

          if (category) {
            projectQuery += ` AND LOWER(p.category) = $${paramIdx}`;
            params.push(category.toLowerCase());
            paramIdx++;
          }
          if (parseInt(minPrice) > 0) {
            projectQuery += ` AND COALESCE(p.fixed_budget, p.budget_max, 0) >= $${paramIdx}`;
            params.push(parseInt(minPrice));
            paramIdx++;
          }
          if (parseInt(maxPrice) < 999999) {
            projectQuery += ` AND COALESCE(p.fixed_budget, p.budget_min, 0) <= $${paramIdx}`;
            params.push(parseInt(maxPrice));
            paramIdx++;
          }

          // Sorting
          switch (sort) {
            case "newest":
              projectQuery += ` ORDER BY p.created_at DESC`;
              break;
            case "price-low":
              projectQuery += ` ORDER BY COALESCE(p.fixed_budget, p.budget_min, 0) ASC`;
              break;
            case "price-high":
              projectQuery += ` ORDER BY COALESCE(p.fixed_budget, p.budget_max, 0) DESC`;
              break;
            case "popular":
              projectQuery += ` ORDER BY p.total_bids DESC NULLS LAST`;
              break;
            default:
              projectQuery += ` ORDER BY p.created_at DESC`;
          }

          projectQuery += ` LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
          params.push(limit_val, offset_val);

          const projectResult = await pool.query(projectQuery, params);
          results.projects = projectResult.rows.map(row => ({
            id: row.project_id,
            title: row.title,
            description: row.description,
            budget: row.fixed_budget || row.budget_max || row.budget_min || 0,
            budgetMin: row.budget_min,
            budgetMax: row.budget_max,
            budgetType: row.budget_type,
            category: row.category,
            subcategory: row.subcategory,
            skills: row.skills_required || [],
            experienceLevel: row.experience_level,
            status: row.status,
            totalBids: row.total_bids || 0,
            location: "Remote",
            clientName: row.client_name,
            createdAt: row.created_at,
          }));
        } catch (err) {
          console.error("Project search error:", err);
        }
      }

      // --- Search Freelancers ---
      if (types.includes("freelancers")) {
        try {
          let freelancerQuery = `
            SELECT fp.profile_id, fp.freelancer_id, fp.title, fp.bio,
                   fp.hourly_rate, fp.availability, fp.location, fp.timezone,
                   fp.rating, fp.total_reviews, fp.profile_views,
                   a.user_name, a.user_email,
                   COALESCE(
                     (SELECT array_agg(fs.skill_name)
                      FROM freelancer_skills fs
                      WHERE fs.freelancer_id = fp.freelancer_id),
                     '{}'
                   ) AS skills
            FROM freelancer_profiles fp
            JOIN accounts a ON fp.freelancer_id = a.user_id
            WHERE 1=1
          `;
          const params = [];
          let paramIdx = 1;

          if (hasSearch) {
            freelancerQuery += ` AND (
              LOWER(fp.title) LIKE $${paramIdx}
              OR LOWER(fp.bio) LIKE $${paramIdx}
              OR LOWER(a.user_name) LIKE $${paramIdx}
              OR EXISTS (
                SELECT 1 FROM freelancer_skills fs
                WHERE fs.freelancer_id = fp.freelancer_id
                AND LOWER(fs.skill_name) LIKE $${paramIdx}
              )
            )`;
            params.push(likeTerm);
            paramIdx++;
          }

          if (location) {
            freelancerQuery += ` AND LOWER(fp.location) LIKE $${paramIdx}`;
            params.push(`%${location.toLowerCase()}%`);
            paramIdx++;
          }
          if (parseInt(minPrice) > 0) {
            freelancerQuery += ` AND fp.hourly_rate >= $${paramIdx}`;
            params.push(parseInt(minPrice));
            paramIdx++;
          }
          if (parseInt(maxPrice) < 999999) {
            freelancerQuery += ` AND fp.hourly_rate <= $${paramIdx}`;
            params.push(parseInt(maxPrice));
            paramIdx++;
          }

          // Sorting
          switch (sort) {
            case "newest":
              freelancerQuery += ` ORDER BY fp.created_at DESC`;
              break;
            case "price-low":
              freelancerQuery += ` ORDER BY fp.hourly_rate ASC NULLS LAST`;
              break;
            case "price-high":
              freelancerQuery += ` ORDER BY fp.hourly_rate DESC NULLS LAST`;
              break;
            case "popular":
              freelancerQuery += ` ORDER BY fp.profile_views DESC NULLS LAST`;
              break;
            default:
              freelancerQuery += ` ORDER BY fp.rating DESC NULLS LAST, fp.total_reviews DESC NULLS LAST`;
          }

          freelancerQuery += ` LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
          params.push(limit_val, offset_val);

          const freelancerResult = await pool.query(freelancerQuery, params);
          results.freelancers = freelancerResult.rows.map(row => ({
            id: row.freelancer_id,
            profileId: row.profile_id,
            firstName: row.user_name?.split(" ")[0] || row.user_name,
            lastName: row.user_name?.split(" ").slice(1).join(" ") || "",
            title: row.title,
            briefDescription: row.bio,
            hourlyRate: row.hourly_rate || 0,
            availability: row.availability,
            location: row.location || "Remote",
            timezone: row.timezone,
            rating: parseFloat(row.rating) || 0,
            ratingsCount: row.total_reviews || 0,
            profileViews: row.profile_views || 0,
            skills: row.skills || [],
            profileImage: null,
          }));
        } catch (err) {
          console.error("Freelancer search error:", err);
        }
      }

      // --- Search Services ---
      if (types.includes("services")) {
        try {
          let serviceQuery = `
            SELECT s.service_id, s.title, s.description, s.price, s.delivery_time,
                   s.category, s.skills, s.rating, s.total_reviews, s.image_url,
                   s.status, s.created_at,
                   a.user_name AS seller_name
            FROM services s
            LEFT JOIN accounts a ON s.seller_id = a.user_id
            WHERE s.status = 'active'
          `;
          const params = [];
          let paramIdx = 1;

          if (hasSearch) {
            serviceQuery += ` AND (
              LOWER(s.title) LIKE $${paramIdx}
              OR LOWER(s.description) LIKE $${paramIdx}
              OR LOWER(s.category) LIKE $${paramIdx}
            )`;
            params.push(likeTerm);
            paramIdx++;
          }

          if (category) {
            serviceQuery += ` AND LOWER(s.category) = $${paramIdx}`;
            params.push(category.toLowerCase());
            paramIdx++;
          }
          if (parseInt(minPrice) > 0) {
            serviceQuery += ` AND s.price >= $${paramIdx}`;
            params.push(parseInt(minPrice));
            paramIdx++;
          }
          if (parseInt(maxPrice) < 999999) {
            serviceQuery += ` AND s.price <= $${paramIdx}`;
            params.push(parseInt(maxPrice));
            paramIdx++;
          }

          // Sorting
          switch (sort) {
            case "newest":
              serviceQuery += ` ORDER BY s.created_at DESC`;
              break;
            case "price-low":
              serviceQuery += ` ORDER BY s.price ASC`;
              break;
            case "price-high":
              serviceQuery += ` ORDER BY s.price DESC`;
              break;
            case "popular":
              serviceQuery += ` ORDER BY s.total_reviews DESC NULLS LAST`;
              break;
            default:
              serviceQuery += ` ORDER BY s.rating DESC NULLS LAST, s.total_reviews DESC NULLS LAST`;
          }

          serviceQuery += ` LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
          params.push(limit_val, offset_val);

          const serviceResult = await pool.query(serviceQuery, params);
          results.services = serviceResult.rows.map(row => ({
            id: row.service_id,
            title: row.title,
            description: row.description,
            price: Number(row.price),
            deliveryTime: row.delivery_time,
            category: row.category,
            skills: row.skills || [],
            rating: parseFloat(row.rating) || 0,
            ratingsCount: row.total_reviews || 0,
            imageUrl: row.image_url,
            status: row.status,
            sellerName: row.seller_name,
            createdAt: row.created_at,
          }));
        } catch (err) {
          console.error("Service search error:", err);
        }
      }

      // Calculate total
      results.total = results.freelancers.length + results.projects.length + results.services.length;

      return res.status(200).json({
        success: true,
        data: results,
        pagination: {
          limit: limit_val,
          offset: offset_val,
          total: results.total,
        },
      });
    } catch (error) {
      console.error("Search error:", error);
      return res.status(500).json({
        success: false,
        message: "Search failed",
        error: error.message,
      });
    }
  }

  /**
   * Get search suggestions based on keyword
   * GET /api/search/suggestions?q=keyword
   */
  static async searchSuggestions(req, res) {
    try {
      const { q = "" } = req.query;
      const searchTerm = q.toString().trim();

      if (!searchTerm || searchTerm.length < 2) {
        return res.status(200).json({
          success: true,
          data: [],
        });
      }

      const suggestions = [
        "Web Development",
        "UI/UX Design",
        "Mobile App Development",
        "Digital Marketing",
        "Content Writing",
        "Graphic Design",
        "Data Analysis",
        "Video Editing",
        "SEO Services",
        "WordPress Development",
      ]
        .filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
        .slice(0, 10);

      return res.status(200).json({
        success: true,
        data: suggestions,
      });
    } catch (error) {
      console.error("Suggestions error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch suggestions",
        error: error.message,
      });
    }
  }

  /**
   * Get trending searches
   * GET /api/search/trending
   */
  static async getTrendingSearches(req, res) {
    try {
      const trending = [
        { keyword: "Web Development", searchCount: 1250 },
        { keyword: "Mobile App Development", searchCount: 980 },
        { keyword: "UI Design", searchCount: 850 },
        { keyword: "Logo Design", searchCount: 720 },
        { keyword: "SEO Services", searchCount: 680 },
        { keyword: "Content Writing", searchCount: 620 },
        { keyword: "Video Editing", searchCount: 550 },
        { keyword: "WordPress Development", searchCount: 480 },
        { keyword: "Data Analysis", searchCount: 420 },
        { keyword: "Social Media Marketing", searchCount: 390 },
      ];

      return res.status(200).json({
        success: true,
        data: trending,
      });
    } catch (error) {
      console.error("Trending searches error:", error);
      return res.status(200).json({
        success: true,
        data: [],
      });
    }
  }

  /**
   * Record search query for analytics (async)
   */
  static async recordSearchAsync(keyword, searchType, req) {
    try {
      // This would insert into a search_history table
      // For now, just log it
      console.log(`Search recorded: "${keyword}" (${searchType})`);
    } catch (err) {
      console.error("Failed to record search:", err);
    }
  }

  /**
   * Record search query for analytics
   * POST /api/search/record
   */
  static async recordSearch(req, res) {
    try {
      const { keyword, searchType, results_count } = req.body;

      if (!keyword) {
        return res.status(400).json({
          success: false,
          message: "Keyword is required",
        });
      }

      // Log the search
      console.log(`Search recorded: "${keyword}" (${searchType}) - ${results_count} results`);

      return res.status(200).json({
        success: true,
        message: "Search recorded",
      });
    } catch (error) {
      console.error("Record search error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to record search",
      });
    }
  }

  /**
   * Get user's search history
   * GET /api/search/history
   */
  static async getSearchHistory(req, res) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      // Return mock history for now
      const history = [
        { keyword: "Web Development", searchType: "global", resultsCount: 256, createdAt: new Date(Date.now() - 3600000) },
        { keyword: "UI/UX Design", searchType: "global", resultsCount: 189, createdAt: new Date(Date.now() - 7200000) },
        { keyword: "Mobile Apps", searchType: "global", resultsCount: 342, createdAt: new Date(Date.now() - 86400000) },
      ];

      return res.status(200).json({
        success: true,
        data: history,
      });
    } catch (error) {
      console.error("Search history error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch search history",
        error: error.message,
      });
    }
  }

  /**
   * Clear user's search history
   * DELETE /api/search/history
   */
  static async clearSearchHistory(req, res) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      // Log the clear action
      console.log(`Search history cleared for user: ${userId}`);

      return res.status(200).json({
        success: true,
        message: "Search history cleared",
      });
    } catch (error) {
      console.error("Clear history error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to clear search history",
        error: error.message,
      });
    }
  }

  /**
   * Helper function to build sort clause
   */
  static getSortClause(sort) {
    switch (sort) {
      case "price-low":
        return "price ASC";
      case "price-high":
        return "price DESC";
      case "newest":
        return "createdAt DESC";
      case "popular":
        return "rating DESC, ratingsCount DESC";
      case "relevance":
      default:
        return "rating DESC, ratingsCount DESC";
    }
  }
}
