import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";
import { AdminSubscriptionController } from "../controllers/adminSubscription.controller.js";

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdminRole(["super_admin", "finance_admin"]));

router.get("/plans", AdminSubscriptionController.getAllPlans);
router.get("/plans/:id", AdminSubscriptionController.getPlanById);
router.post("/plans", AdminSubscriptionController.createPlan);
router.put("/plans/:id", AdminSubscriptionController.updatePlan);
router.delete("/plans/:id", AdminSubscriptionController.deletePlan);
router.put("/plans/:id/toggle", AdminSubscriptionController.togglePlanStatus);

router.get("/sales-offers", AdminSubscriptionController.getSalesOffers);
router.post("/sales-offers", AdminSubscriptionController.createSalesOffer);
router.put("/sales-offers/:id", AdminSubscriptionController.updateSalesOffer);
router.delete("/sales-offers/:id", AdminSubscriptionController.deleteSalesOffer);
router.put("/sales-offers/:id/toggle", AdminSubscriptionController.toggleSalesOffer);

export default router;
