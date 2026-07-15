import express from "express";
import { ClientController, ClientAnalyticsController } from "../controllers/client.controller.js";
import { ProjectReactionController } from "../controllers/freelancer.controller.js";
import { NotificationController } from "../controllers/notification.controller.js";
import { EscrowController } from "../controllers/escrow.controller.js";
import { upload, messageAttachmentUpload } from "../config/multer.config.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";

const clientRouter = express.Router();

// All routes require authentication
clientRouter.use(authenticateToken);

// Profile routes
clientRouter.post("/onboarding", ClientController.createProfile);
clientRouter.get("/profile", ClientController.getProfile);
clientRouter.put("/profile", ClientController.updateProfile);

// Browse freelancers (client dashboard)
clientRouter.get("/freelancers/browse", ClientController.browseFreelancers);

// Project routes
clientRouter.post("/projects/upload-attachments", messageAttachmentUpload.array("attachments", 10), ClientController.uploadProjectAttachments);
clientRouter.post("/projects", ClientController.createProject);
clientRouter.get("/projects", ClientController.getMyProjects);
clientRouter.get("/projects/:id", ClientController.getProjectById);
clientRouter.put("/projects/:id", ClientController.updateProject);

// Bid routes (for receiving and managing bids on client's projects)
clientRouter.get("/bids", ClientController.getReceivedBids);
clientRouter.put("/bids/:bid_id/status", ClientController.updateBidStatus);

// Contest routes (client creates and awards design contests)
clientRouter.post("/contests", ClientController.createContest);
clientRouter.get("/contests", ClientController.getContests);
clientRouter.get("/contests/:id", ClientController.getContestById);
clientRouter.put("/contests/:id", ClientController.updateContest);
clientRouter.get("/contests/:id/entries", ClientController.getContestEntries);
clientRouter.put("/contests/:id/award/:entryId", ClientController.awardContestEntry);

// Dispute routes (clients can raise and submit evidence)
clientRouter.get("/disputes", ClientController.getDisputes);
clientRouter.post("/disputes", ClientController.createDispute);
clientRouter.get("/disputes/:id", ClientController.getDisputeById);
clientRouter.post("/disputes/:id/evidence", ClientController.addDisputeEvidence);
clientRouter.post("/disputes/:id/evidence/upload", upload.array("document", 10), ClientController.addDisputeEvidenceFiles);

// Project reactions (clients can view who liked/disliked their projects)
clientRouter.get("/projects/:project_id/reactions", ProjectReactionController.getProjectReactions);
clientRouter.get("/projects/:project_id/reactions/counts", ProjectReactionController.getReactionCounts);

// Notification routes (for clients to receive notifications)
clientRouter.get("/notifications", NotificationController.getNotifications);
clientRouter.get("/notifications/unread-count", NotificationController.getUnreadCount);
clientRouter.put("/notifications/:id/read", NotificationController.markAsRead);
clientRouter.put("/notifications/mark-all-read", NotificationController.markAllAsRead);
clientRouter.delete("/notifications/:id", NotificationController.deleteNotification);

// Analytics routes
clientRouter.get("/analytics/project-overview", ClientAnalyticsController.getProjectOverview);
clientRouter.get("/analytics/spending-overview", ClientAnalyticsController.getSpendingOverview);
clientRouter.get("/analytics/spending-trend", ClientAnalyticsController.getSpendingTrend);
clientRouter.get("/analytics/spending-by-category", ClientAnalyticsController.getSpendingByCategory);
clientRouter.get("/analytics/milestone-overview", ClientAnalyticsController.getMilestoneOverview);
clientRouter.get("/analytics/milestones-by-project", ClientAnalyticsController.getMilestonesByProject);
clientRouter.get("/analytics/freelancer-performance", ClientAnalyticsController.getFreelancerPerformance);

// Escrow routes
clientRouter.post("/escrow/fund", EscrowController.fundEscrow);
clientRouter.get("/escrow/:projectId", EscrowController.getProjectEscrow);

// Invoice routes
clientRouter.get("/invoices", EscrowController.getUserInvoices);
clientRouter.get("/invoices/:invoiceId", EscrowController.getInvoiceById);
clientRouter.get("/projects/:projectId/invoices", EscrowController.getProjectInvoices);

export { clientRouter };
