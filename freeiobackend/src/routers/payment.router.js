import express from 'express';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { PaymentController } from '../controllers/payment.controller.js';

const router = express.Router();

// Webhook endpoint (no authentication - verified by Stripe signature)
router.post('/webhook', PaymentController.handleWebhook);

// Protected routes (require authentication)
router.use(authenticateToken);

// Wallet routes
router.get('/wallet', PaymentController.getWallet);
router.get('/wallet/transactions', PaymentController.getTransactions);
router.post('/wallet/create-intent', PaymentController.createWalletPaymentIntent);
router.post('/wallet/confirm', PaymentController.confirmWalletPayment);
router.post('/wallet/checkout', PaymentController.createWalletCheckoutSession);
router.post('/wallet/checkout-verify', PaymentController.verifyWalletCheckoutPayment);

export default router;
