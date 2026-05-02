import { AdminUserManagementRepo } from "../repositories/adminUserManagement.repo.js";
import { httpError } from "../utils/httpError.js";

export class AdminUserManagementService {
  /**
   * Get all platform users with filters
   */
  static async getAllUsers({ search, role, kycStatus, status, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    
    const users = await AdminUserManagementRepo.findAllUsers({
      search,
      role,
      kycStatus,
      status,
      limit,
      offset
    });

    const total = await AdminUserManagementRepo.countUsers({
      search,
      role,
      kycStatus,
      status
    });

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get user by ID with full details
   */
  static async getUserById(userId) {
    if (!userId) throw httpError(400, "User ID is required");
    
    const user = await AdminUserManagementRepo.findUserById(userId);
    if (!user) throw httpError(404, "User not found");
    
    return user;
  }

  /**
   * Ban a user
   */
  static async banUser(userId, adminId, reason = "No reason provided") {
    if (!userId) throw httpError(400, "User ID is required");
    if (!adminId) throw httpError(400, "Admin ID is required");
    
    const user = await AdminUserManagementRepo.findUserById(userId);
    if (!user) throw httpError(404, "User not found");
    
    if (user.account_status === 'banned') {
      throw httpError(400, "User is already banned");
    }

    const result = await AdminUserManagementRepo.updateUserStatus(userId, {
      account_status: 'banned',
      banned_reason: reason,
      banned_by: adminId,
      banned_at: new Date()
    });

    return result;
  }

  /**
   * Unban a user
   */
  static async unbanUser(userId, adminId) {
    if (!userId) throw httpError(400, "User ID is required");
    if (!adminId) throw httpError(400, "Admin ID is required");
    
    const user = await AdminUserManagementRepo.findUserById(userId);
    if (!user) throw httpError(404, "User not found");
    
    if (user.account_status !== 'banned') {
      throw httpError(400, "User is not banned");
    }

    const result = await AdminUserManagementRepo.updateUserStatus(userId, {
      account_status: 'active',
      banned_reason: null,
      banned_by: null,
      banned_at: null,
      unbanned_by: adminId,
      unbanned_at: new Date()
    });

    return result;
  }

  /**
   * Verify KYC manually by admin
   */
  static async verifyKYC(userId, adminId, notes = "") {
    if (!userId) throw httpError(400, "User ID is required");
    if (!adminId) throw httpError(400, "Admin ID is required");
    
    const user = await AdminUserManagementRepo.findUserById(userId);
    if (!user) throw httpError(404, "User not found");
    
    if (user.user_type !== 'freelancer') {
      throw httpError(400, "Only freelancers can have KYC verification");
    }

    const result = await AdminUserManagementRepo.updateKYCStatus(userId, {
      status: 'verified',
      admin_notes: notes,
      verified_by: adminId,
      verified_at: new Date()
    });

    if (!result) {
      throw httpError(404, "KYC record not found for this user");
    }

    return result;
  }

  /**
   * Reject KYC
   */
  static async rejectKYC(userId, adminId, reason) {
    if (!userId) throw httpError(400, "User ID is required");
    if (!adminId) throw httpError(400, "Admin ID is required");
    if (!reason) throw httpError(400, "Rejection reason is required");
    
    const user = await AdminUserManagementRepo.findUserById(userId);
    if (!user) throw httpError(404, "User not found");
    
    if (user.user_type !== 'freelancer') {
      throw httpError(400, "Only freelancers can have KYC verification");
    }

    const result = await AdminUserManagementRepo.updateKYCStatus(userId, {
      status: 'rejected',
      admin_notes: reason,
      verified_by: adminId,
      verified_at: new Date()
    });

    if (!result) {
      throw httpError(404, "KYC record not found for this user");
    }

    return result;
  }
}
