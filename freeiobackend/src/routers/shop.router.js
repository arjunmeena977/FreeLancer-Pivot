import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { ShopController } from "../controllers/shop.controller.js";

const router = express.Router();

// Public routes
router.get("/products", ShopController.getAllProducts);
router.get("/products/:id", ShopController.getProductById);

// Protected routes
router.post("/products", authenticateToken, ShopController.createProduct);
router.put("/products/:id", authenticateToken, ShopController.updateProduct);
router.delete("/products/:id", authenticateToken, ShopController.deleteProduct);

// Orders
router.post("/checkout", authenticateToken, ShopController.checkoutProduct);
router.get("/orders/buyer", authenticateToken, ShopController.getBuyerProductOrders);

export default router;
