import express from "express";
import { DashboardController } from "../controllers/dashboard.controller.js";
import { ProfileController } from "../controllers/profile.controller.js";
import {
  ProjectController,
  BidController,
  PortfolioController,
  SkillController,
  CertificationController,
  LanguageController,
  WalletController,
  WithdrawalController,
  SubscriptionController,
  AnalyticsController,
  AssessmentController,
  KYCController,
  DisputeController,
  ContestController,
  SettingsController,
  MessageController,
  CompleteProfileController,
  ProjectReactionController
} from "../controllers/freelancer.controller.js";
import { NotificationController } from "../controllers/notification.controller.js";
import { EscrowController } from "../controllers/escrow.controller.js";
import { upload } from "../config/multer.config.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// ============================
// DASHBOARD ROUTES
// ============================
router.get("/dashboard", DashboardController.getDashboard);
router.get("/dashboard/stats", DashboardController.getQuickStats);

// Debug endpoint to check JWT user info
router.get("/debug/user-info", (req, res) => {
  console.log('[DEBUG] User info from JWT:', JSON.stringify(req.user, null, 2));
  res.json({
    message: "Check server console for full user object",
    userId: req.user.id,
    userName: req.user.user_name,
    userEmail: req.user.user_email,
    userType: req.user.user_type,
    fullUser: req.user
  });
});

// ============================
// PROFILE ROUTES
// ============================
router.get("/profile", ProfileController.getProfile);
router.put("/profile", ProfileController.updateProfile);
router.put("/profile/account", ProfileController.updateAccount);
router.post("/profile/change-password", ProfileController.changePassword);

// Skills CRUD
router.post("/profile/skills", ProfileController.addSkill);
router.put("/profile/skills/:skill_id", ProfileController.updateSkill);
router.delete("/profile/skills/:skill_id", ProfileController.deleteSkill);

// Education CRUD
router.post("/profile/education", ProfileController.addEducation);
router.put("/profile/education/:education_id", ProfileController.updateEducation);
router.delete("/profile/education/:education_id", ProfileController.deleteEducation);

// Work Experience CRUD
router.post("/profile/work-experience", ProfileController.addWorkExperience);
router.put("/profile/work-experience/:experience_id", ProfileController.updateWorkExperience);
router.delete("/profile/work-experience/:experience_id", ProfileController.deleteWorkExperience);

// Awards CRUD
router.post("/profile/awards", ProfileController.addAward);
router.put("/profile/awards/:award_id", ProfileController.updateAward);
router.delete("/profile/awards/:award_id", ProfileController.deleteAward);

// ============================
// PORTFOLIO ROUTES
// ============================
router.get("/portfolio", PortfolioController.getPortfolio);
router.post("/portfolio", PortfolioController.createPortfolioItem);
router.put("/portfolio/:id", PortfolioController.updatePortfolioItem);
router.delete("/portfolio/:id", PortfolioController.deletePortfolioItem);

// ============================
// SKILLS ROUTES
// ============================
router.get("/skills", SkillController.getSkills);
router.post("/skills", SkillController.addSkill);
router.put("/skills/:id", SkillController.updateSkill);
router.delete("/skills/:id", SkillController.deleteSkill);

// ============================
// CERTIFICATIONS ROUTES
// ============================
router.get("/certifications", CertificationController.getCertifications);
router.post("/certifications", CertificationController.addCertification);
router.put("/certifications/:id", CertificationController.updateCertification);
router.delete("/certifications/:id", CertificationController.deleteCertification);

// ============================
// LANGUAGES ROUTES
// ============================
router.get("/languages", LanguageController.getLanguages);
router.post("/languages", LanguageController.addLanguage);
router.put("/languages/:id", LanguageController.updateLanguage);
router.delete("/languages/:id", LanguageController.deleteLanguage);

// ============================
// PROJECTS ROUTES
// ============================
router.get("/projects/browse", ProjectController.browseProjects);
router.get("/projects/matched", ProjectController.getMatchedProjects);
router.get("/projects/active", ProjectController.getActiveProjects);
router.get("/projects/offers", ProjectController.getProjectOffers);
router.put("/projects/:id/accept-offer", ProjectController.acceptProjectOffer);
router.put("/projects/:id/reject-offer", ProjectController.rejectProjectOffer);
router.get("/projects/:id", ProjectController.getProjectById);
router.get("/projects/:id/milestones", ProjectController.getProjectMilestones);
router.put("/projects/:id/milestones/:milestoneId", ProjectController.updateMilestone);

// ============================
// CONTEST ROUTES
// ============================
router.get("/contests", ContestController.browseContests);
router.get("/contests/my-entries", ContestController.getMyEntries);
router.get("/contests/:id", ContestController.getContestById);
router.post("/contests/:id/entries", ContestController.submitEntry);

// ============================
// BIDS ROUTES
// ============================
router.get("/bids", BidController.getBids);
router.post("/bids", BidController.createBid);
router.get("/bids/stats", BidController.getBidStats);
router.get("/bids/:id", BidController.getBidById);
router.put("/bids/:id", BidController.updateBid);
router.delete("/bids/:id", BidController.deleteBid);

// Get all bids for a specific project (for viewing proposals)
router.get("/projects/:project_id/bids", BidController.getProjectBids);

// ============================
// WALLET ROUTES
// ============================
router.get("/wallet", WalletController.getWallet);
router.get("/wallet/transactions", WalletController.getTransactions);
router.get("/wallet/pending", WalletController.getPendingTransactions);
router.get("/wallet/held", WalletController.getHeldTransactions);

// ============================
// WITHDRAWAL ROUTES
// ============================
router.get("/withdrawals", WithdrawalController.getWithdrawals);
router.post("/withdrawals", WithdrawalController.requestWithdrawal);
router.get("/withdrawals/:id", WithdrawalController.getWithdrawalById);

// ============================
// SUBSCRIPTION ROUTES
// ============================
router.get("/subscriptions/current", SubscriptionController.getCurrentSubscription);
router.get("/subscriptions/plans", SubscriptionController.getAllPlans);
router.post("/subscriptions/upgrade", SubscriptionController.upgradeSubscription);
router.put("/subscriptions/auto-renew", SubscriptionController.updateAutoRenew);
router.delete("/subscriptions/cancel", SubscriptionController.cancelSubscription);

// ============================
// ANALYTICS ROUTES
// ============================
router.get("/analytics/overview", AnalyticsController.getOverview);
router.get("/analytics/bids", AnalyticsController.getBidAnalytics);
router.get("/analytics/earnings", AnalyticsController.getEarningsAnalytics);
router.get("/analytics/ratings", AnalyticsController.getRatingAnalytics);
router.get("/analytics/category-revenue", AnalyticsController.getCategoryRevenue);
router.get("/analytics/subscription-usage", AnalyticsController.getSubscriptionUsage);

// ============================
// SKILL ASSESSMENT ROUTES
// ============================
router.get("/assessments/available", AssessmentController.getAvailableAssessments);
router.get("/assessments/completed", AssessmentController.getCompletedAssessments);
router.post("/assessments/:id/start", AssessmentController.startAssessment);
router.post("/assessments/:id/submit", AssessmentController.submitAssessment);
router.get("/assessments/:id/certificate", AssessmentController.getCertificate);

// ============================
// KYC ROUTES
// ============================
router.get("/kyc", KYCController.getKYCStatus);
router.post("/kyc/upload-documents", KYCController.uploadDocuments);
router.post("/kyc/upload-video", KYCController.uploadVideo);

// ============================
// DISPUTE ROUTES
// ============================
router.get("/disputes", DisputeController.getDisputes);
router.post("/disputes", DisputeController.createDispute);
router.get("/disputes/:id", DisputeController.getDisputeById);
router.post("/disputes/:id/evidence", DisputeController.addEvidence);
router.post("/disputes/:id/evidence/upload", upload.array("document", 10), DisputeController.addEvidenceFiles);

// ============================
// SETTINGS ROUTES
// ============================
router.get("/settings/notifications", SettingsController.getNotificationSettings);
router.put("/settings/notifications", SettingsController.updateNotificationSettings);

// ============================
// MESSAGE ROUTES
// ============================
router.get("/messages/conversations", MessageController.getConversations);
router.get("/messages/:conversationId", MessageController.getMessages);
router.post("/messages", MessageController.sendMessage);
router.put("/messages/:conversationId/read", MessageController.markAsRead);

// ============================
// COMPLETE PROFILE ROUTES (UNIFIED API)
// ============================
router.get("/complete-profile", CompleteProfileController.getCompleteProfile);
router.put("/complete-profile", CompleteProfileController.updateCompleteProfile);

// ============================
// PROJECT REACTION ROUTES
// ============================
router.post("/projects/reactions", ProjectReactionController.toggleReaction);
router.delete("/projects/:project_id/reactions", ProjectReactionController.removeReaction);
router.get("/projects/:project_id/reactions", ProjectReactionController.getProjectReactions);
router.get("/projects/:project_id/reactions/counts", ProjectReactionController.getReactionCounts);
router.get("/projects/:project_id/reactions/user", ProjectReactionController.getUserReaction);

// ============================
// INVOICE & ESCROW ROUTES
// ============================
router.get("/invoices", EscrowController.getUserInvoices);
router.get("/invoices/:invoiceId", EscrowController.getInvoiceById);
router.get("/projects/:projectId/invoices", EscrowController.getProjectInvoices);
router.get("/projects/:projectId/escrow", EscrowController.getProjectEscrow);

// ============================
// NOTIFICATION ROUTES
// ============================
router.get("/notifications", NotificationController.getNotifications);
router.get("/notifications/unread-count", NotificationController.getUnreadCount);
router.put("/notifications/:id/read", NotificationController.markAsRead);
router.put("/notifications/mark-all-read", NotificationController.markAllAsRead);
router.delete("/notifications/:id", NotificationController.deleteNotification);

export default router;
