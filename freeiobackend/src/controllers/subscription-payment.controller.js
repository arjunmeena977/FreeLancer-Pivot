import { StripeService } from '../services/stripe.service.js';
import { SubscriptionRepo } from '../repositories/subscription.repo.js';
import { SubscriptionPlanRepo as SubscriptionPlansRepo } from '../repositories/subscription-plans.repo.js';
import { WalletRepo } from '../repositories/wallet.repo.js';
import { TransactionRepo } from '../repositories/transaction.repo.js';
import { SubscriptionSalesRepo } from '../repositories/subscription-sales.repo.js';
import { StatusCodes } from 'http-status-codes';

function buildPlanFeatures(plan) {
  const defaults = {
    basic_profile: true,
    priority_listing: false,
    featured_bids: false,
    quick_support: false,
    highlight_in_search: false,
    top_ranking: false,
    exclusive_badge: false
  };

  switch (plan?.plan_type) {
    case 'starter':
      defaults.priority_listing = true;
      break;
    case 'pro':
      defaults.priority_listing = true;
      defaults.featured_bids = true;
      defaults.quick_support = true;
      break;
    case 'elite':
      defaults.priority_listing = true;
      defaults.featured_bids = true;
      defaults.quick_support = true;
      defaults.highlight_in_search = true;
      break;
    case 'unlimited':
      defaults.priority_listing = true;
      defaults.featured_bids = true;
      defaults.quick_support = true;
      defaults.highlight_in_search = true;
      defaults.top_ranking = true;
      defaults.exclusive_badge = true;
      break;
    default:
      break;
  }

  return {
    ...defaults,
    benefit_text: plan?.benefits || ''
  };
}

export class SubscriptionPaymentController {
  /**
   * Create checkout session for subscription purchase
   * POST /api/subscriptions/purchase
   */
  static async purchaseSubscription(req, res) {
    try {
      const { planId, billingCycle = 'monthly', currency } = req.body;
      const userId = req.user.id;
      const userEmail = req.user.user_email;
      const userName = req.user.user_name || req.user.first_name || req.user.user_email;

      if (!planId) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Plan ID is required'
        });
      }

      // Validate billing cycle
      if (!['monthly', 'quarterly', 'yearly'].includes(billingCycle)) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Invalid billing cycle. Must be monthly, quarterly, or yearly'
        });
      }

      // Get subscription plan details
      const plan = await SubscriptionPlansRepo.findById(planId);
      if (!plan) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Subscription plan not found'
        });
      }

      if (!plan.is_active) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'This subscription plan is not available'
        });
      }

      // Calculate price based on billing cycle
      let finalPrice = parseFloat(plan.price_usd);
      if (billingCycle === 'quarterly') {
        finalPrice = finalPrice * 3 * 0.95; // 5% discount for quarterly
      } else if (billingCycle === 'yearly') {
        finalPrice = finalPrice * 12 * 0.85; // 15% discount for yearly
      }

      // Apply sales offer if active
      const activeSale = await SubscriptionSalesRepo.getActiveSale();
      if (activeSale) {
        const discountFactor = (100 - parseFloat(activeSale.discount_percent)) / 100;
        finalPrice = finalPrice * discountFactor;
        finalPrice = Math.round(finalPrice * 100) / 100; // Round to 2 decimal places
      }

      // Check if user already has an active subscription
      const activeSubscription = await SubscriptionRepo.findCurrentByFreelancer(userId);
      if (activeSubscription) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'You already have an active subscription',
          data: {
            currentSubscription: activeSubscription
          }
        });
      }

      // Create or get Stripe customer
      const customer = await StripeService.createCustomer(
        userEmail,
        userName,
        {
          user_id: userId,
          integration: 'freeio_subscription'
        }
      );

      // Create Stripe checkout session
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const checkoutSession = await StripeService.createCheckoutSession({
        priceAmount: finalPrice,
        planName: plan.plan_name,
        billingCycle: billingCycle,
        successUrl: `${frontendUrl}/freelancer/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${frontendUrl}/freelancer/subscriptions`,
        customerId: customer.id,
        currency: currency,
        metadata: {
          user_id: userId,
          plan_id: planId,
          plan_type: plan.plan_type,
          billing_cycle: billingCycle,
          monthly_bids: plan.monthly_bids
        }
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Checkout session created successfully',
        data: {
          sessionId: checkoutSession.sessionId,
          url: checkoutSession.url,
          plan: plan,
          billingCycle: billingCycle,
          price: finalPrice
        }
      });
    } catch (error) {
      console.error('Error creating subscription checkout:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to create checkout session'
      });
    }
  }

  /**
   * Verify subscription payment and activate subscription
   * POST /api/subscriptions/verify
   */
  static async verifySubscriptionPayment(req, res) {
    try {
      const { sessionId } = req.body;
      const userId = req.user.id;

      if (!sessionId) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Session ID is required'
        });
      }

      // Retrieve checkout session from Stripe
      const session = await StripeService.retrieveCheckoutSession(sessionId);

      if (session.payment_status !== 'paid') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment has not been completed',
          status: session.payment_status
        });
      }

      // Verify user ID matches
      if (session.metadata.user_id !== userId) {
        return res.status(StatusCodes.FORBIDDEN).json({
          success: false,
          message: 'Unauthorized to verify this payment'
        });
      }

      // Check if subscription already created for this session
      const existingSubscriptions = await SubscriptionRepo.findByFreelancer(userId);
      const alreadyProcessed = existingSubscriptions.find(sub =>
        sub.transaction_id === sessionId
      );

      if (alreadyProcessed) {
        return res.status(StatusCodes.OK).json({
          success: true,
          message: 'Subscription already activated',
          data: {
            subscription: alreadyProcessed
          }
        });
      }

      // Get plan details
      const plan = await SubscriptionPlansRepo.findById(session.metadata.plan_id);
      if (!plan) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Subscription plan not found'
        });
      }

      // Calculate subscription dates
      const billingCycle = session.metadata.billing_cycle;
      const startDate = new Date();
      const endDate = new Date(startDate);
      
      switch (billingCycle) {
        case 'monthly':
          endDate.setMonth(endDate.getMonth() + 1);
          break;
        case 'quarterly':
          endDate.setMonth(endDate.getMonth() + 3);
          break;
        case 'yearly':
          endDate.setFullYear(endDate.getFullYear() + 1);
          break;
        default:
          endDate.setMonth(endDate.getMonth() + 1);
      }

      // Create subscription record
      const subscription = await SubscriptionRepo.create({
        freelancer_id: userId,
        plan_name: plan.plan_name,
        plan_type: plan.plan_type,
        price: session.amount_total / 100, // Convert from cents to dollars
        billing_cycle: billingCycle,
        bid_credits: parseInt(session.metadata.monthly_bids) || plan.monthly_bids || 0,
        features: buildPlanFeatures(plan),
        start_date: startDate,
        end_date: endDate,
        auto_renew: true,
        status: 'active',
        payment_method: 'stripe',
        last_payment_date: startDate,
        next_billing_date: endDate
      });

      // Update subscription with transaction_id
      const updatedSubscription = await SubscriptionRepo.update(subscription.subscription_id, {
        transaction_id: sessionId
      });

      // Create wallet transaction record for subscription purchase
      const wallet = await WalletRepo.getOrCreate(userId);
      await TransactionRepo.create({
        wallet_id: wallet.wallet_id,
        type: 'debit',
        amount: session.amount_total / 100, // Convert from cents
        status: 'completed',
        description: `Subscription purchase: ${plan.plan_name} (${billingCycle})`,
        reference_id: sessionId
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Subscription activated successfully!',
        data: {
          subscription: updatedSubscription
        }
      });
    } catch (error) {
      console.error('Error verifying subscription payment:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to verify subscription payment'
      });
    }
  }

  /**
   * Get current subscription status
   * GET /api/subscriptions/current
   */
  static async getCurrentSubscription(req, res) {
    try {
      const userId = req.user.id;

      const subscription = await SubscriptionRepo.findCurrentByFreelancer(userId);

      if (!subscription) {
        return res.status(StatusCodes.OK).json({
          success: true,
          message: 'No active subscription found',
          data: {
            subscription: null
          }
        });
      }

      return res.status(StatusCodes.OK).json({
        success: true,
        data: {
          subscription: subscription
        }
      });
    } catch (error) {
      console.error('Error fetching current subscription:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch subscription'
      });
    }
  }

  /**
   * Get subscription history
   * GET /api/subscriptions/history
   */
  static async getSubscriptionHistory(req, res) {
    try {
      const userId = req.user.id;

      const subscriptions = await SubscriptionRepo.findByFreelancer(userId);

      return res.status(StatusCodes.OK).json({
        success: true,
        data: {
          subscriptions: subscriptions
        }
      });
    } catch (error) {
      console.error('Error fetching subscription history:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch subscription history'
      });
    }
  }

  /**
   * Cancel subscription
   * POST /api/subscriptions/cancel
   */
  static async cancelSubscription(req, res) {
    try {
      const userId = req.user.id;

      const subscription = await SubscriptionRepo.findCurrentByFreelancer(userId);

      if (!subscription) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'No active subscription found'
        });
      }

      // Update subscription to cancelled (will remain active until end date)
      const updatedSubscription = await SubscriptionRepo.update(subscription.subscription_id, {
        auto_renew: false,
        status: 'cancelled'
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Subscription cancelled. Access will continue until the end of billing period.',
        data: {
          subscription: updatedSubscription,
          remainingDays: Math.ceil((new Date(updatedSubscription.end_date) - new Date()) / (1000 * 60 * 60 * 24))
        }
      });
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to cancel subscription'
      });
    }
  }

  /**
   * Get available subscription plans (public)
   * GET /api/subscriptions/plans
   */
  static async getSubscriptionPlans(req, res) {
    try {
      const plans = await SubscriptionPlansRepo.findAll();

      return res.status(StatusCodes.OK).json({
        success: true,
        data: {
          plans: plans
        }
      });
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch subscription plans'
      });
    }
  }

  /**
   * Get active sale configuration
   * GET /api/subscriptions/active-sale
   */
  static async getActiveSale(req, res) {
    try {
      const sale = await SubscriptionSalesRepo.getActiveSale();
      return res.status(StatusCodes.OK).json({
        success: true,
        data: {
          sale: sale
        }
      });
    } catch (error) {
      console.error('Error fetching active subscription sale:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch active subscription sale'
      });
    }
  }
}
