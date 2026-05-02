/**
 * Run AI Tables Migration
 * 
 * This script creates all required database tables for AI & Smart Systems features
 * 
 * Usage:
 *   node run-ai-migration.js
 */

import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'freelance',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD
});

async function runMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Starting AI Tables Migration...\n');
    
    // Read SQL migration file
    const sqlFilePath = join(__dirname, 'src', 'migrations', 'create-ai-tables.sql');
    const sql = readFileSync(sqlFilePath, 'utf8');
    
    console.log('📄 Executing SQL migration...');
    
    // Execute the migration
    await client.query(sql);
    
    console.log('✅ Migration completed successfully!\n');
    
    // Verify tables were created
    console.log('📊 Verifying created tables...\n');
    
    const verifyQuery = `
      SELECT 
        table_name,
        pg_size_pretty(pg_total_relation_size(quote_ident(table_name))) AS size,
        (SELECT COUNT(*) FROM information_schema.columns 
         WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public'
        AND table_name IN (
          'ai_project_matches',
          'ai_verifications',
          'freelancer_ranking_scores',
          'ai_usage_logs'
        )
      ORDER BY table_name;
    `;
    
    const result = await client.query(verifyQuery);
    
    console.table(result.rows);
    
    console.log('\n✨ All AI tables have been created successfully!\n');
    console.log('📋 Created tables:');
    console.log('   1. ai_project_matches - Stores AI-generated project suggestions');
    console.log('   2. ai_verifications - Stores fraud/fake profile alerts');
    console.log('   3. freelancer_ranking_scores - Stores ranking calculations');
    console.log('   4. ai_usage_logs - Tracks AI API usage (optional)\n');
    
    console.log('🎯 Next steps:');
    console.log('   1. Get an API key from OpenAI (https://platform.openai.com/)');
    console.log('   2. Add OPENAI_API_KEY to your .env file');
    console.log('   3. Install AI dependencies: npm install openai');
    console.log('   4. Copy AI service files from the implementation guide');
    console.log('   5. Test the AI endpoints\n');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('\nError details:', error);
    
    // Check if tables already exist
    if (error.message.includes('already exists')) {
      console.log('\n⚠️  Some tables already exist. This is okay if you ran this migration before.');
      console.log('   The migration uses "CREATE TABLE IF NOT EXISTS" so existing tables won\'t be affected.\n');
    }
    
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the migration
runMigration()
  .then(() => {
    console.log('✅ Migration script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration script failed:', error);
    process.exit(1);
  });
