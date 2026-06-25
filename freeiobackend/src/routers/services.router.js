import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { ServicesController } from "../controllers/services.controller.js";

const router = express.Router();

// Public routes
router.get("/", ServicesController.getAllServices);
router.get("/:id", ServicesController.getServiceById);

// Protected routes (require login)
router.post("/", authenticateToken, ServicesController.createService);
router.put("/:id", authenticateToken, ServicesController.updateService);
router.delete("/:id", authenticateToken, ServicesController.deleteService);

// Order routes
router.post("/orders/purchase", authenticateToken, ServicesController.purchaseService);
router.get("/orders/buyer", authenticateToken, ServicesController.getBuyerOrders);
router.get("/orders/seller", authenticateToken, ServicesController.getSellerOrders);
router.put("/orders/:id/status", authenticateToken, ServicesController.updateOrderStatus);

export default router;
