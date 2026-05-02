import express from "express";
import { MilestoneController } from "../controllers/milestone.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// All milestone routes require authentication
router.use(authenticateToken);

// CRUD
router.post("/create", MilestoneController.createMilestone);
router.get("/project/:projectId", MilestoneController.getMilestonesByProject);
router.put("/:milestoneId", MilestoneController.updateMilestone);
router.delete("/:milestoneId", MilestoneController.deleteMilestone);

// Workflow
router.post("/:milestoneId/complete", MilestoneController.completeMilestone);
router.post("/:milestoneId/approve", MilestoneController.approveMilestone);
router.post("/:milestoneId/reject", MilestoneController.rejectMilestone);

// Payments / progress
router.post("/:milestoneId/release-payment", MilestoneController.releaseMilestonePayment);
router.post("/project/:projectId/final", MilestoneController.releaseFinalPayment);
router.get("/project/:projectId/payment-history", MilestoneController.getPaymentHistory);
router.get("/project/:projectId/progress", MilestoneController.getProjectProgress);

export default router;
