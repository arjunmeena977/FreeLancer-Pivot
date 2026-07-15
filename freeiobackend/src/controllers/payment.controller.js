import { StripeService } from '../services/stripe.service.js';
import { WalletRepo } from '../repositories/wallet.repo.js';
import { TransactionRepo } from '../repositories/transaction.repo.js';
import { StatusCodes } from 'http-status-codes';

export class PaymentController {
  /**
   * Create a payment intent for adding funds to wallet
   * POST /api/payments/wallet/create-intent
   */
  static async createWalletPaymentIntent(req, res) {
    try {
      const { amount } = req.body;
      const userId = req.user.id;

      // Validation
      if (!amount || amount <= 0) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Invalid amount. Amount must be greater than 0.'
        });
      }

      if (amount < 5) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Minimum deposit amount is $5.00'
        });
      }

      if (amount > 10000) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Maximum deposit amount is $10,000'
        });
      }

      // Get or create wallet
      const wallet = await WalletRepo.getOrCreate(userId);

      // Create payment intent
      const paymentIntent = await StripeService.createPaymentIntent(
        amount,
        'usd',
        {
          user_id: userId,
          wallet_id: wallet.wallet_id,
          type: 'wallet_topup'
        }
      );

      // Create pending transaction record
      const transaction = await TransactionRepo.create({
        wallet_id: wallet.wallet_id,
        type: 'credit',
        amount: amount,
        status: 'pending',
        description: 'Wallet top-up via Stripe',
        reference_id: paymentIntent.paymentIntentId
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Payment intent created successfully',
        data: {
          clientSecret: paymentIntent.clientSecret,
          paymentIntentId: paymentIntent.paymentIntentId,
          amount: amount,
          transactionId: transaction.transaction_id
        }
      });
    } catch (error) {
      console.error('Error creating wallet payment intent:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to create payment intent'
      });
    }
  }

  /**
   * Confirm wallet payment and update balance
   * POST /api/payments/wallet/confirm
   */
  static async confirmWalletPayment(req, res) {
    try {
      const { paymentIntentId } = req.body;
      const userId = req.user.id;

      if (!paymentIntentId) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment intent ID is required'
        });
      }

      // Retrieve payment intent from Stripe
      const paymentIntent = await StripeService.retrievePaymentIntent(paymentIntentId);

      if (paymentIntent.status !== 'succeeded') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment has not succeeded yet',
          status: paymentIntent.status
        });
      }

      // Get wallet
      const wallet = await WalletRepo.findByFreelancer(userId);
      if (!wallet) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Wallet not found'
        });
      }

      // Find transaction by reference_id
      const transactions = await TransactionRepo.findByWallet(wallet.wallet_id, 100);
      const transaction = transactions.find(t => t.reference_id === paymentIntentId);

      if (!transaction) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      if (transaction.status === 'completed') {
        return res.status(StatusCodes.OK).json({
          success: true,
          message: 'Payment already processed',
          data: {
            wallet: wallet,
            transaction: transaction
          }
        });
      }

      // Update wallet balance
      const amount = parseFloat(transaction.amount);
      const updatedWallet = await WalletRepo.updateBalance(userId, {
        available_balance: parseFloat(wallet.available_balance) + amount,
        total_earned: parseFloat(wallet.total_earned) + amount
      });

      // Update transaction status
      const updatedTransaction = await TransactionRepo.update(transaction.transaction_id, {
        status: 'completed'
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: 'Funds added to wallet successfully',
        data: {
          wallet: updatedWallet,
          transaction: updatedTransaction
        }
      });
    } catch (error) {
      console.error('Error confirming wallet payment:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to confirm payment'
      });
    }
  }

  /**
   * Get wallet balance and transaction history
   * GET /api/payments/wallet
   */
  static async getWallet(req, res) {
    try {
      const userId = req.user.id;

      // Get or create wallet
      const wallet = await WalletRepo.getOrCreate(userId);

      // Get transaction history
      const transactions = await TransactionRepo.findByWallet(wallet.wallet_id, 50);

      return res.status(StatusCodes.OK).json({
        success: true,
        data: {
          wallet: wallet,
          transactions: transactions
        }
      });
    } catch (error) {
      console.error('Error fetching wallet:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch wallet'
      });
    }
  }

  /**
   * Get transaction history
   * GET /api/payments/wallet/transactions
   */
  static async getTransactions(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 50, offset = 0 } = req.query;

      const wallet = await WalletRepo.findByFreelancer(userId);
      if (!wallet) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Wallet not found'
        });
      }

      const transactions = await TransactionRepo.findByWallet(
        wallet.wallet_id,
        parseInt(limit),
        parseInt(offset)
      );

      return res.status(StatusCodes.OK).json({
        success: true,
        data: {
          transactions: transactions,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: transactions.length
          }
        }
      });
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to fetch transactions'
      });
    }
  }

  static async getExchangeRate() {
    let exchangeRate = 83.5;
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (res.ok) {
        const data = await res.json();
        if (data?.rates?.INR) {
          exchangeRate = Number(data.rates.INR);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch live conversion rate on backend, using fallback:', err);
    }
    return exchangeRate;
  }

  /**
   * Create Stripe Checkout session for wallet top-up
   * POST /api/payments/wallet/checkout
   */
  static async createWalletCheckoutSession(req, res) {
    try {
      const { amount, currency } = req.body;
      const userId = req.user.id;
      const userEmail = req.user.user_email;
      const userName = req.user.user_name || req.user.first_name || userEmail;

      const selectedCurrency = (currency || 'USD').toUpperCase();
      let exchangeRate = 1.0;
      if (selectedCurrency === 'INR') {
        exchangeRate = await PaymentController.getExchangeRate();
      }

      const parsedAmount = parseFloat(amount);
      const minDeposit = selectedCurrency === 'INR' ? Math.round(5 * exchangeRate) : 5;
      const maxDeposit = selectedCurrency === 'INR' ? Math.round(10000 * exchangeRate) : 10000;
      const symbol = selectedCurrency === 'INR' ? '₹' : '$';

      if (!parsedAmount || parsedAmount < minDeposit) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: `Minimum deposit is ${symbol}${minDeposit.toLocaleString()}`
        });
      }
      if (parsedAmount > maxDeposit) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: `Maximum deposit is ${symbol}${maxDeposit.toLocaleString()}`
        });
      }

      const usdAmount = selectedCurrency === 'INR' ? (parsedAmount / exchangeRate) : parsedAmount;
      const wallet = await WalletRepo.getOrCreate(userId);
      const customer = await StripeService.createCustomer(userEmail, userName, { user_id: userId });
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

      const session = await StripeService.createCheckoutSession({
        priceAmount: usdAmount,
        planName: selectedCurrency === 'INR'
          ? `Wallet Top-up — ₹${parsedAmount.toFixed(2)}`
          : `Wallet Top-up — $${parsedAmount.toFixed(2)}`,
        billingCycle: 'one-time',
        successUrl: `${frontendUrl}/freelancer/wallet/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${frontendUrl}/freelancer/wallet`,
        customerId: customer.id,
        currency: selectedCurrency,
        metadata: {
          user_id: userId,
          wallet_id: wallet.wallet_id,
          type: 'wallet_topup',
          amount: usdAmount.toString(),
          original_currency: selectedCurrency,
          original_amount: parsedAmount.toString(),
        },
      });

      // Create pending transaction record
      await TransactionRepo.create({
        wallet_id: wallet.wallet_id,
        type: 'credit',
        amount: usdAmount,
        status: 'pending',
        description: selectedCurrency === 'INR'
          ? `Wallet top-up via Stripe — ₹${parsedAmount.toFixed(2)} ($${usdAmount.toFixed(2)} USD)`
          : `Wallet top-up via Stripe — $${parsedAmount.toFixed(2)}`,
        reference_id: session.sessionId,
      });

      return res.status(StatusCodes.OK).json({
        success: true,
        data: { url: session.url, sessionId: session.sessionId },
      });
    } catch (error) {
      console.error('Error creating wallet checkout session:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: error.message || 'Failed to create checkout session',
      });
    }
  }

  /**
   * Verify wallet checkout payment and credit balance
   * POST /api/payments/wallet/checkout-verify
   */
  static async verifyWalletCheckoutPayment(req, res) {
    try {
      const { sessionId } = req.body;
      const userId = req.user.id;

      if (!sessionId) {
        return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Session ID is required' });
      }

      const session = await StripeService.retrieveCheckoutSession(sessionId);
      if (session.payment_status !== 'paid') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false, message: 'Payment not completed', status: session.payment_status,
        });
      }

      const wallet = await WalletRepo.findByFreelancer(userId);
      if (!wallet) {
        return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Wallet not found' });
      }

      const transactions = await TransactionRepo.findByWallet(wallet.wallet_id, 100);
      const transaction = transactions.find(t => t.reference_id === sessionId);

      if (!transaction) {
        return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Transaction record not found' });
      }

      // Idempotent – already processed
      if (transaction.status === 'completed') {
        return res.status(StatusCodes.OK).json({
          success: true, message: 'Payment already processed', data: { wallet, transaction },
        });
      }

      const amount = parseFloat(transaction.amount);
      const updatedWallet = await WalletRepo.updateBalance(userId, {
        available_balance: parseFloat(wallet.available_balance) + amount,
        total_earned: parseFloat(wallet.total_earned) + amount,
      });
      const updatedTransaction = await TransactionRepo.update(transaction.transaction_id, { status: 'completed' });

      return res.status(StatusCodes.OK).json({
        success: true,
        message: `$${amount.toFixed(2)} added to your wallet!`,
        data: { wallet: updatedWallet, transaction: updatedTransaction },
      });
    } catch (error) {
      console.error('Error verifying wallet checkout payment:', error);
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false, message: error.message || 'Failed to verify payment',
      });
    }
  }

  static async handleWebhook(req, res) {
    const signature = req.headers['stripe-signature'];
    const rawBody = req.rawBody; // Need raw body for signature verification

    try {
      const event = StripeService.verifyWebhookSignature(rawBody, signature);

      console.log('Webhook received:', event.type);

      // Handle different event types
      switch (event.type) {
        case 'payment_intent.succeeded':
          await PaymentController.handlePaymentSucceeded(event.data.object);
          break;

        case 'payment_intent.payment_failed':
          await PaymentController.handlePaymentFailed(event.data.object);
          break;

        case 'charge.refunded':
          await PaymentController.handleRefund(event.data.object);
          break;

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      return res.status(StatusCodes.OK).json({ received: true });
    } catch (error) {
      console.error('Webhook error:', error);
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: error.message || 'Webhook processing failed'
      });
    }
  }

  /**
   * Handle successful payment
   */
  static async handlePaymentSucceeded(paymentIntent) {
    try {
      console.log('Processing successful payment:', paymentIntent.id);

      const metadata = paymentIntent.metadata;
      if (metadata.type === 'wallet_topup') {
        const wallet = await WalletRepo.findByFreelancer(metadata.user_id);
        if (wallet) {
          const amount = paymentIntent.amount / 100; // Convert cents to dollars

          // Update wallet balance
          await WalletRepo.updateBalance(metadata.user_id, {
            available_balance: parseFloat(wallet.available_balance) + amount,
            total_earned: parseFloat(wallet.total_earned) + amount
          });

          // Update transaction status
          const transactions = await TransactionRepo.findByWallet(wallet.wallet_id);
          const transaction = transactions.find(t => t.reference_id === paymentIntent.id);
          
          if (transaction && transaction.status === 'pending') {
            await TransactionRepo.update(transaction.transaction_id, {
              status: 'completed'
            });
          }

          console.log(`Wallet ${wallet.wallet_id} credited with $${amount}`);
        }
      }
    } catch (error) {
      console.error('Error handling payment success:', error);
    }
  }

  /**
   * Handle failed payment
   */
  static async handlePaymentFailed(paymentIntent) {
    try {
      console.log('Processing failed payment:', paymentIntent.id);

      const metadata = paymentIntent.metadata;
      if (metadata.wallet_id) {
        // Update transaction status to failed
        const transactions = await TransactionRepo.findByWallet(metadata.wallet_id);
        const transaction = transactions.find(t => t.reference_id === paymentIntent.id);
        
        if (transaction) {
          await TransactionRepo.update(transaction.transaction_id, {
            status: 'failed'
          });
        }
      }
    } catch (error) {
      console.error('Error handling payment failure:', error);
    }
  }

  /**
   * Handle refund
   */
  static async handleRefund(charge) {
    try {
      console.log('Processing refund:', charge.id);
      
      // Find transaction and update wallet balance
      // Implementation depends on your refund requirements
    } catch (error) {
      console.error('Error handling refund:', error);
    }
  }
}
