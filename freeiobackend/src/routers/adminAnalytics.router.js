import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";
import { AdminAnalyticsController } from "../controllers/adminAnalytics.controller.js";

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdminRole(["super_admin"]));

router.get("/overview", AdminAnalyticsController.getDashboardOverview);
router.get("/revenue", AdminAnalyticsController.getRevenueBreakdown);
router.get("/subscriptions", AdminAnalyticsController.getSubscriptionDetails);
router.get("/top-categories", AdminAnalyticsController.getTopCategories);
router.get("/users-by-country", AdminAnalyticsController.getUsersByCountry);
router.get("/disputes", AdminAnalyticsController.getDisputeMetrics);
router.get("/skill-assessments/freelancers", AdminAnalyticsController.getAssessmentFreelancers);
router.put("/skill-assessments/freelancers/:freelancerId/top-10", AdminAnalyticsController.setFreelancerTopTenPercent);

export default router;
