import { AdminAnalyticsService } from "../services/adminAnalytics.service.js";

export class AdminAnalyticsController {
  static async getDashboardOverview(req, res) {
    try {
      const data = await AdminAnalyticsService.getDashboardOverview();
      return res.status(200).json(data);
    } catch (error) {
      console.error("[AdminAnalyticsController.getDashboardOverview]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getRevenueBreakdown(req, res) {
    try {
      const data = await AdminAnalyticsService.getRevenueBreakdown();
      return res.status(200).json(data);
    } catch (error) {
      console.error("[AdminAnalyticsController.getRevenueBreakdown]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getSubscriptionDetails(req, res) {
    try {
      const data = await AdminAnalyticsService.getSubscriptionDetails();
      return res.status(200).json(data);
    } catch (error) {
      console.error("[AdminAnalyticsController.getSubscriptionDetails]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getTopCategories(req, res) {
    try {
      const data = await AdminAnalyticsService.getTopCategories();
      return res.status(200).json({ categories: data });
    } catch (error) {
      console.error("[AdminAnalyticsController.getTopCategories]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getUsersByCountry(req, res) {
    try {
      const data = await AdminAnalyticsService.getUsersByCountry();
      return res.status(200).json({ countries: data });
    } catch (error) {
      console.error("[AdminAnalyticsController.getUsersByCountry]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getDisputeMetrics(req, res) {
    try {
      const data = await AdminAnalyticsService.getDisputeMetrics();
      return res.status(200).json(data);
    } catch (error) {
      console.error("[AdminAnalyticsController.getDisputeMetrics]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getAssessmentFreelancers(req, res) {
    try {
      const { search = null, limit = 50, offset = 0 } = req.query;
      const data = await AdminAnalyticsService.getAssessmentFreelancers({
        search,
        limit: parseInt(limit, 10),
        offset: parseInt(offset, 10),
      });

      return res.status(200).json({ freelancers: data });
    } catch (error) {
      console.error("[AdminAnalyticsController.getAssessmentFreelancers]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async setFreelancerTopTenPercent(req, res) {
    try {
      const { freelancerId } = req.params;
      const { is_top_ten_percent } = req.body || {};

      if (typeof is_top_ten_percent !== "boolean") {
        return res.status(400).json({ error: "is_top_ten_percent must be a boolean" });
      }

      const data = await AdminAnalyticsService.setFreelancerTopTenPercent(
        freelancerId,
        is_top_ten_percent,
        req.user?.id || req.user?.user_id || null
      );

      return res.status(200).json(data);
    } catch (error) {
      console.error("[AdminAnalyticsController.setFreelancerTopTenPercent]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
