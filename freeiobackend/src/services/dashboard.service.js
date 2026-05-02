import { AnalyticsRepo } from "../repositories/analytics.repo.js";
import { BidRepo } from "../repositories/bid.repo.js";
import { ProjectRepo } from "../repositories/project.repo.js";
import { FreelancerProfileRepo } from "../repositories/freelancerProfile.repo.js";
import { WalletRepo } from "../repositories/wallet.repo.js";

export class DashboardService {
  static async getFreelancerDashboard(freelancer_id) {
    try {
      // Get overview stats
      const overview = await AnalyticsRepo.getFreelancerOverview(freelancer_id);
      
      // Get recent bids
      const recentBids = await BidRepo.getRecentBids(freelancer_id, 5);
      
      // Get recent activities
      const recentActivities = await AnalyticsRepo.getRecentActivities(freelancer_id, 10);
      
      // Get profile data
      const profile = await FreelancerProfileRepo.findByFreelancer(freelancer_id);

      return {
        overview,
        recentBids,
        recentActivities,
        profile: profile || {}
      };
    } catch (error) {
      throw new Error(`Failed to get dashboard data: ${error.message}`);
    }
  }

  static async getQuickStats(freelancer_id) {
    return await AnalyticsRepo.getFreelancerOverview(freelancer_id);
  }
}
