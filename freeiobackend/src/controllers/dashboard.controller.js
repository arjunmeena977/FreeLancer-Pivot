import { DashboardService } from "../services/dashboard.service.js";

export class DashboardController {
  static async getDashboard(req, res) {
    try {
      const freelancer_id = req.user.user_id; // From auth middleware
      
      const dashboardData = await DashboardService.getFreelancerDashboard(freelancer_id);
      
      return res.status(200).json(dashboardData);
    } catch (error) {
      console.error("[DashboardController.getDashboard]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getQuickStats(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      
      const stats = await DashboardService.getQuickStats(freelancer_id);
      
      return res.status(200).json(stats);
    } catch (error) {
      console.error("[DashboardController.getQuickStats]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
