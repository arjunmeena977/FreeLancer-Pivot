import stripe, { isStripeConfigured } from '../config/stripe.config.js';

export class StripeService {
  /**
   * Check if Stripe is configured
   */
  static checkStripeConfigured() {
    if (!isStripeConfigured()) {
      throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to environment variables.');
    }
  }

  /**
   * Create a payment intent for wallet top-up
   * @param {number} amount - Amount in dollars (e.g., 50.00)
   * @param {string} currency - Currency code (default: 'usd')
   * @param {object} metadata - Additional metadata
   * @returns {Promise<object>} Payment intent object with client_secret
   */
  static async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    this.checkStripeConfigured();

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        metadata: {
          ...metadata,
          integration: 'freeio_wallet'
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: paymentIntent.status
      };
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw new Error(`Failed to create payment intent: ${error.message}`);
    }
  }

  /**
   * Create a checkout session for subscription purchase
   * @param {object} params - Checkout session parameters
   * @returns {Promise<object>} Checkout session with URL
   */
  static async createCheckoutSession({
    priceAmount,
    planName,
    billingCycle,
    successUrl,
    cancelUrl,
    customerId,
    currency = 'usd',
    metadata = {}
  }) {
    this.checkStripeConfigured();

    try {
      const selectedCurrency = String(currency).toLowerCase();
      let unitAmount = Math.round(priceAmount * 100);
      let finalPriceAmount = priceAmount;

      if (selectedCurrency === 'inr') {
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
        finalPriceAmount = priceAmount * exchangeRate;
        unitAmount = Math.round(finalPriceAmount * 100);
        metadata.exchange_rate = exchangeRate.toString();
        metadata.original_price_usd = priceAmount.toString();
      }

      const session = await stripe.checkout.sessions.create({
        mode: 'payment', // One-time payment for subscription
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: selectedCurrency,
              product_data: {
                name: planName,
                description: `${billingCycle} subscription to ${planName}`,
              },
              unit_amount: unitAmount,
            },
            quantity: 1,
          },
        ],
        customer: customerId,
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          ...metadata,
          integration: 'freeio_subscription',
          plan_name: planName,
          billing_cycle: billingCycle,
          currency: selectedCurrency,
        },
      });

      return {
        sessionId: session.id,
        url: session.url,
        status: session.payment_status
      };
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw new Error(`Failed to create checkout session: ${error.message}`);
    }
  }

  /**
   * Retrieve a payment intent
   * @param {string} paymentIntentId - Payment intent ID
   * @returns {Promise<object>} Payment intent object
   */
  static async retrievePaymentIntent(paymentIntentId) {
    this.checkStripeConfigured();

    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      console.error('Error retrieving payment intent:', error);
      throw new Error(`Failed to retrieve payment intent: ${error.message}`);
    }
  }

  /**
   * Retrieve a checkout session
   * @param {string} sessionId - Checkout session ID
   * @returns {Promise<object>} Checkout session object
   */
  static async retrieveCheckoutSession(sessionId) {
    this.checkStripeConfigured();

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      return session;
    } catch (error) {
      console.error('Error retrieving checkout session:', error);
      throw new Error(`Failed to retrieve checkout session: ${error.message}`);
    }
  }

  /**
   * Create or retrieve a Stripe customer
   * @param {string} email - Customer email
   * @param {string} name - Customer name
   * @param {object} metadata - Additional metadata
   * @returns {Promise<object>} Stripe customer object
   */
  static async createCustomer(email, name, metadata = {}) {
    this.checkStripeConfigured();

    try {
      // Check if customer already exists
      const existingCustomers = await stripe.customers.list({
        email: email,
        limit: 1
      });

      if (existingCustomers.data.length > 0) {
        return existingCustomers.data[0];
      }

      // Create new customer
      const customer = await stripe.customers.create({
        email,
        name,
        metadata: {
          ...metadata,
          integration: 'freeio'
        }
      });

      return customer;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw new Error(`Failed to create customer: ${error.message}`);
    }
  }

  /**
   * Create a refund
   * @param {string} paymentIntentId - Payment intent ID to refund
   * @param {number} amount - Amount to refund (optional, full refund if not specified)
   * @returns {Promise<object>} Refund object
   */
  static async createRefund(paymentIntentId, amount = null) {
    this.checkStripeConfigured();

    try {
      const refundParams = {
        payment_intent: paymentIntentId,
      };

      if (amount) {
        refundParams.amount = Math.round(amount * 100); // Convert to cents
      }

      const refund = await stripe.refunds.create(refundParams);
      return refund;
    } catch (error) {
      console.error('Error creating refund:', error);
      throw new Error(`Failed to create refund: ${error.message}`);
    }
  }

  /**
   * Verify webhook signature
   * @param {string} payload - Raw request body
   * @param {string} signature - Stripe signature header
   * @returns {object} Verified event object
   */
  static verifyWebhookSignature(payload, signature) {
    this.checkStripeConfigured();

    try {
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
      return event;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw new Error(`Webhook signature verification failed: ${error.message}`);
    }
  }

  /**
   * List all payment methods for a customer
   * @param {string} customerId - Stripe customer ID
   * @returns {Promise<array>} Array of payment methods
   */
  static async listPaymentMethods(customerId) {
    this.checkStripeConfigured();

    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });
      return paymentMethods.data;
    } catch (error) {
      console.error('Error listing payment methods:', error);
      throw new Error(`Failed to list payment methods: ${error.message}`);
    }
  }
}
