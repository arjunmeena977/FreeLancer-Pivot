import { AdminAnalyticsRepo } from "../repositories/adminAnalytics.repo.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export class AdminAnalyticsService {
  /**
   * Full dashboard overview — aggregates all analytics sections
   */
  static async getDashboardOverview() {
    const [
      users,
      projects,
      escrow,
      subscriptions,
      disputes,
    ] = await Promise.all([
      AdminAnalyticsRepo.getUserCounts(),
      AdminAnalyticsRepo.getProjectCounts(),
      AdminAnalyticsRepo.getEscrowAndCommissions(),
      AdminAnalyticsRepo.getSubscriptionStats(),
      AdminAnalyticsRepo.getDisputeMetrics(),
    ]);

    return { users, projects, escrow, subscriptions, disputes };
  }

  /**
   * Revenue breakdown by month and category
   */
  static async getRevenueBreakdown() {
    const [byMonth, byCategory] = await Promise.all([
      AdminAnalyticsRepo.getRevenueByMonth(),
      AdminAnalyticsRepo.getRevenueByCategory(),
    ]);
    return { byMonth, byCategory };
  }

  /**
   * Subscription details with plan breakdown
   */
  static async getSubscriptionDetails() {
    const [stats, byPlan] = await Promise.all([
      AdminAnalyticsRepo.getSubscriptionStats(),
      AdminAnalyticsRepo.getSubscriptionsByPlan(),
    ]);
    return { stats, byPlan };
  }

  /**
   * Top categories by earnings and activity
   */
  static async getTopCategories() {
    return AdminAnalyticsRepo.getTopCategories();
  }

  /**
   * Country-based user distribution
   */
  static async getUsersByCountry() {
    return AdminAnalyticsRepo.getUsersByCountry();
  }

  /**
   * Dispute metrics with win rates
   */
  static async getDisputeMetrics() {
    return AdminAnalyticsRepo.getDisputeMetrics();
  }

  static async getAssessmentFreelancers({ search = null, limit = 50, offset = 0 } = {}) {
    return AdminAnalyticsRepo.getAssessmentFreelancers({ search, limit, offset });
  }

  static async setFreelancerTopTenPercent(freelancerId, isTopTenPercent, adminUserId) {
    if (!freelancerId) {
      throw httpError(400, "Freelancer id is required");
    }

    const updated = await AdminAnalyticsRepo.setFreelancerTopTenPercent(
      freelancerId,
      isTopTenPercent,
      adminUserId
    );

    if (!updated) {
      throw httpError(404, "Freelancer not found");
    }

    return updated;
  }
}
