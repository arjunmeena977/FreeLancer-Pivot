import { pool } from './src/config/db.js';

async function fixSubscriptionsTable() {
  try {
    console.log('Checking subscriptions table...');
    
    // Create extension
    await pool.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // Create subscriptions table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
          subscription_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
          freelancer_id uuid REFERENCES accounts(user_id) ON DELETE CASCADE,
          plan_name VARCHAR(100) NOT NULL,
          plan_type VARCHAR(50) CHECK (plan_type IN ('free', 'basic', 'professional', 'enterprise', 'starter', 'pro', 'elite', 'unlimited')),
          price DECIMAL(10, 2) NOT NULL,
          billing_cycle VARCHAR(50) CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
          bid_credits INTEGER DEFAULT 0,
          used_bid_credits INTEGER DEFAULT 0,
          features JSONB, -- Store plan features
          start_date TIMESTAMP NOT NULL,
          end_date TIMESTAMP NOT NULL,
          auto_renew BOOLEAN DEFAULT TRUE,
          status VARCHAR(50) CHECK (status IN ('active', 'cancelled', 'expired', 'suspended')) DEFAULT 'active',
          payment_method VARCHAR(50),
          last_payment_date TIMESTAMP,
          next_billing_date TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_subscriptions_freelancer_id ON subscriptions(freelancer_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
    `);

    console.log('✅ subscriptions table ensured');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating subscriptions table:', error);
    process.exit(1);
  }
}

fixSubscriptionsTable();
