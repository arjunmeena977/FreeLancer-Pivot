import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Stripe with your secret key
// For testing, use test keys (sk_test_...)
// For production, use live keys (sk_live_...)
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    })
  : null;

// Webhook endpoint secret for verifying webhook signatures
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

// Check if Stripe is properly configured
export const isStripeConfigured = () => {
  return !!stripe && !!process.env.STRIPE_SECRET_KEY;
};

// Log configuration status
if (!stripe) {
  console.warn('⚠️  Stripe is not configured. Payment features will be disabled.');
  console.warn('   Add STRIPE_SECRET_KEY to your .env file to enable payments.');
} else {
  console.log('✅ Stripe initialized successfully');
}

export default stripe;
