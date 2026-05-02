import { AdminUserManagementService } from "../services/adminUserManagement.service.js";

export class AdminUserManagementController {
  /**
   * Get all platform users (freelancers and clients)
   * GET /api/admin/users
   * Query params: ?search=string&role=string&kycStatus=string&status=string&page=1&limit=10
   */
  static async getAllUsers(req, res) {
    try {
      const { search, role, kycStatus, status, page = 1, limit = 10 } = req.query;
      const result = await AdminUserManagementService.getAllUsers({
        search,
        role,
        kycStatus,
        status,
        page: parseInt(page),
        limit: parseInt(limit)
      });
      return res.status(200).json(result);
    } catch (error) {
      console.error("[AdminUserManagementController.getAllUsers]", error);
      return res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get user details by ID
   * GET /api/admin/users/:userId
   */
  static async getUserById(req, res) {
    try {
      const { userId } = req.params;
      const user = await AdminUserManagementService.getUserById(userId);
      return res.status(200).json(user);
    } catch (error) {
      console.error("[AdminUserManagementController.getUserById]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  /**
   * Ban a user
   * PUT /api/admin/users/:userId/ban
   * Body: { reason: string }
   */
  static async banUser(req, res) {
    try {
      const { userId } = req.params;
      const { reason } = req.body;
      const admin_id = req.user.user_id;
      
      const result = await AdminUserManagementService.banUser(userId, admin_id, reason);
      return res.status(200).json({ success: true, message: "User banned successfully", user: result });
    } catch (error) {
      console.error("[AdminUserManagementController.banUser]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  /**
   * Unban a user
   * PUT /api/admin/users/:userId/unban
   */
  static async unbanUser(req, res) {
    try {
      const { userId } = req.params;
      const admin_id = req.user.user_id;
      
      const result = await AdminUserManagementService.unbanUser(userId, admin_id);
      return res.status(200).json({ success: true, message: "User unbanned successfully", user: result });
    } catch (error) {
      console.error("[AdminUserManagementController.unbanUser]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  /**
   * Verify KYC manually
   * PUT /api/admin/users/:userId/verify-kyc
   * Body: { notes: string }
   */
  static async verifyKYC(req, res) {
    try {
      const { userId } = req.params;
      const { notes } = req.body;
      const admin_id = req.user.user_id;
      
      const result = await AdminUserManagementService.verifyKYC(userId, admin_id, notes);
      return res.status(200).json({ success: true, message: "KYC verified successfully", kyc: result });
    } catch (error) {
      console.error("[AdminUserManagementController.verifyKYC]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  /**
   * Reject KYC
   * PUT /api/admin/users/:userId/reject-kyc
   * Body: { reason: string }
   */
  static async rejectKYC(req, res) {
    try {
      const { userId } = req.params;
      const { reason } = req.body;
      const admin_id = req.user.user_id;
      
      const result = await AdminUserManagementService.rejectKYC(userId, admin_id, reason);
      return res.status(200).json({ success: true, message: "KYC rejected", kyc: result });
    } catch (error) {
      console.error("[AdminUserManagementController.rejectKYC]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
