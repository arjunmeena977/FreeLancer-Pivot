import express from "express";
import { AdminUserManagementController } from "../controllers/adminUserManagement.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";

const adminUserManagementRouter = express.Router();

// All routes require authentication and admin role
adminUserManagementRouter.use(authenticateToken);
adminUserManagementRouter.use(requireAdminRole());

// Get all users with filters
adminUserManagementRouter.get("/", AdminUserManagementController.getAllUsers);

// Get user by ID
adminUserManagementRouter.get("/:userId", AdminUserManagementController.getUserById);

// Ban user
adminUserManagementRouter.put("/:userId/ban", AdminUserManagementController.banUser);

// Unban user
adminUserManagementRouter.put("/:userId/unban", AdminUserManagementController.unbanUser);

// Verify KYC
adminUserManagementRouter.put("/:userId/verify-kyc", AdminUserManagementController.verifyKYC);

// Reject KYC
adminUserManagementRouter.put("/:userId/reject-kyc", AdminUserManagementController.rejectKYC);

export default adminUserManagementRouter;
