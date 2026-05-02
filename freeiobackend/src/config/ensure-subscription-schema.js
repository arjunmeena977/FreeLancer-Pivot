import { pool } from './db.js';
import { pathToFileURL } from 'url';

function sanitizePlanType(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (!v) return null;
  return /^[a-z0-9_-]+$/.test(v) ? v : null;
}

export async function ensureSubscriptionSchema(clientArg = null) {
  const client = clientArg || await pool.connect();
  const shouldRelease = !clientArg;

  try {
    await client.query(`
      ALTER TABLE subscriptions
      ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(255)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_subscriptions_transaction_id
      ON subscriptions(transaction_id)
    `);

    const legacyDefaults = ['free', 'starter', 'pro', 'elite', 'unlimited', 'basic', 'premium', 'enterprise'];

    const existingSubTypesResult = await client.query(`
      SELECT DISTINCT plan_type
      FROM subscriptions
      WHERE plan_type IS NOT NULL
    `);

    const catalogTypesResult = await client.query(`
      SELECT DISTINCT plan_type
      FROM subscription_plans
      WHERE plan_type IS NOT NULL
    `);

    const allowedSet = new Set(legacyDefaults);
    for (const row of existingSubTypesResult.rows) {
      const normalized = sanitizePlanType(row.plan_type);
      if (normalized) allowedSet.add(normalized);
    }
    for (const row of catalogTypesResult.rows) {
      const normalized = sanitizePlanType(row.plan_type);
      if (normalized) allowedSet.add(normalized);
    }

    const allowedPlanTypes = Array.from(allowedSet).sort();
    const allowedSql = allowedPlanTypes.map((p) => `'${p}'`).join(', ');

    await client.query(`
      ALTER TABLE subscriptions
      DROP CONSTRAINT IF EXISTS subscriptions_plan_type_check
    `);

    await client.query(`
      ALTER TABLE subscriptions
      ADD CONSTRAINT subscriptions_plan_type_check
      CHECK (lower(plan_type) IN (${allowedSql}))
    `);

    return true;
  } finally {
    if (shouldRelease) {
      client.release();
    }
  }
}

const isDirectRun = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  ensureSubscriptionSchema()
    .then(() => {
      console.log('✅ Ensured subscriptions schema (transaction_id + plan_type constraint) is ready');
      return pool.end();
    })
    .catch(async (error) => {
      console.error('❌ Failed ensuring subscription schema:', error.message);
      try {
        await pool.end();
      } catch {
        // no-op
      }
      process.exit(1);
    });
}
