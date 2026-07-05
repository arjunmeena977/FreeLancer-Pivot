import express from 'express';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { SubscriptionPaymentController } from '../controllers/subscription-payment.controller.js';

const router = express.Router();

// Public route - get available plans
router.get('/plans', SubscriptionPaymentController.getSubscriptionPlans);
router.get('/active-sale', SubscriptionPaymentController.getActiveSale);

// Protected routes (require authentication)
router.use(authenticateToken);

// Subscription management
router.get('/current', SubscriptionPaymentController.getCurrentSubscription);
router.get('/history', SubscriptionPaymentController.getSubscriptionHistory);
router.post('/purchase', SubscriptionPaymentController.purchaseSubscription);
router.post('/verify', SubscriptionPaymentController.verifySubscriptionPayment);
router.post('/cancel', SubscriptionPaymentController.cancelSubscription);

export default router;
