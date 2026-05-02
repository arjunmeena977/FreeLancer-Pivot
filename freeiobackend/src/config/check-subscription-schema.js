import { pool } from './db.js';

async function checkSubscriptionSchema() {
  try {
    const dbResult = await pool.query('SELECT current_database() AS db');
    const columnResult = await pool.query(
      'SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 AND column_name = $3',
      ['public', 'subscriptions', 'transaction_id']
    );
    const constraintResult = await pool.query(
      "SELECT conname, pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c WHERE c.conrelid = 'subscriptions'::regclass AND c.conname = 'subscriptions_plan_type_check'"
    );
    const subscriptionTypes = await pool.query('SELECT DISTINCT plan_type FROM subscriptions WHERE plan_type IS NOT NULL ORDER BY 1');
    const catalogTypes = await pool.query('SELECT DISTINCT plan_type FROM subscription_plans WHERE plan_type IS NOT NULL ORDER BY 1');

    console.log(`DB: ${dbResult.rows[0].db}`);
    console.log(`subscriptions.transaction_id exists: ${columnResult.rowCount > 0}`);
    console.log(`subscriptions_plan_type_check exists: ${constraintResult.rowCount > 0}`);
    if (constraintResult.rowCount > 0) {
      console.log(`constraint definition: ${constraintResult.rows[0].definition}`);
    }
    console.log('subscription table plan types:', subscriptionTypes.rows.map(r => r.plan_type));
    console.log('subscription_plans catalog types:', catalogTypes.rows.map(r => r.plan_type));
  } catch (error) {
    console.error('Schema check failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

checkSubscriptionSchema();
