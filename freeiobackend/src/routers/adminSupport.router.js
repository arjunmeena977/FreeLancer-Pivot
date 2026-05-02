import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";
import { AdminSupportController } from "../controllers/adminSupport.controller.js";

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdminRole(["support_admin", "super_admin"]));

router.get("/disputes", AdminSupportController.getDisputes);
router.put("/disputes/:disputeId/resolve", AdminSupportController.resolveDispute);
router.get("/disputes/:disputeId/review", AdminSupportController.getDisputeReview);
router.put("/disputes/:disputeId/finalize", AdminSupportController.finalizeDispute);

router.get("/tickets", AdminSupportController.getTickets);
router.put("/tickets/:ticketId", AdminSupportController.updateTicket);

router.get("/user-reports", AdminSupportController.getUserReports);
router.put("/user-reports/:reportId", AdminSupportController.updateUserReport);

router.get("/messages/conversations", AdminSupportController.getConversations);
router.get("/messages/:ticketId", AdminSupportController.getConversationMessages);
router.post("/messages/:ticketId", AdminSupportController.sendMessage);

export default router;
