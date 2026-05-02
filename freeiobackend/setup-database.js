import { pool } from './src/config/db.js';
import fs from 'fs';

async function setupDatabase() {
  try {
    console.log('🔄 Reading SQL schema...');
    const sql = fs.readFileSync('./src/config/db.sql', 'utf8');
    
    console.log('🔄 Creating database tables...');
    await pool.query(sql);
    
    console.log('✅ Database setup complete!');
    console.log('✅ All tables created successfully:');
    console.log('   - freelancer_skills');
    console.log('   - certifications');
    console.log('   - freelancer_languages');
    console.log('   - portfolios');
    console.log('   - projects');
    console.log('   - bids');
    console.log('   - milestones');
    console.log('   - wallets');
    console.log('   - transactions');
    console.log('   - withdrawals');
    console.log('   - subscriptions');
    console.log('   - skill_assessments');
    console.log('   - assessment_attempts');
    console.log('   - kyc_verifications');
    console.log('   - disputes');
    console.log('   - conversations');
    console.log('   - messages');
    console.log('   - notification_settings');
    console.log('   - freelancer_profiles');
    console.log('   - reviews');
    console.log('   - analytics_events');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

setupDatabase();
