import { pool } from './src/config/db.js';

async function checkBids() {
  try {
    console.log('\n=== CHECKING BIDS IN DATABASE ===\n');
    
    // 1. Check total bids
    const totalBids = await pool.query('SELECT COUNT(*) FROM bids');
    console.log('Total bids in database:', totalBids.rows[0].count);
    
    // 2. Get all bids with details
    const allBids = await pool.query(`
      SELECT 
        b.bid_id,
        b.freelancer_id,
        b.project_id,
        b.amount,
        b.status,
        b.created_at,
        p.title as project_title,
        a.user_name as client_name,
        f.user_name as freelancer_name
      FROM bids b
      LEFT JOIN projects p ON b.project_id = p.project_id
      LEFT JOIN accounts a ON p.client_id = a.user_id
      LEFT JOIN accounts f ON b.freelancer_id = f.user_id
      ORDER BY b.created_at DESC
      LIMIT 20
    `);
    
    console.log('\nRecent bids:');
    if (allBids.rows.length === 0) {
      console.log('No bids found in database!');
    } else {
      allBids.rows.forEach((bid, index) => {
        console.log(`\n${index + 1}. Bid ID: ${bid.bid_id}`);
        console.log(`   Freelancer: ${bid.freelancer_name} (${bid.freelancer_id})`);
        console.log(`   Project: ${bid.project_title}`);
        console.log(`   Client: ${bid.client_name}`);
        console.log(`   Amount: $${bid.amount}`);
        console.log(`   Status: ${bid.status}`);
        console.log(`   Created: ${bid.created_at}`);
      });
    }
    
    // 3. Group bids by freelancer
    const bidsByFreelancer = await pool.query(`
      SELECT 
        b.freelancer_id,
        a.user_name,
        a.user_email,
        COUNT(*) as bid_count
      FROM bids b
      LEFT JOIN accounts a ON b.freelancer_id = a.user_id
      GROUP BY b.freelancer_id, a.user_name, a.user_email
      ORDER BY bid_count DESC
    `);
    
    console.log('\n\n=== BIDS BY FREELANCER ===');
    if (bidsByFreelancer.rows.length === 0) {
      console.log('No freelancers have placed bids yet.');
    } else {
      bidsByFreelancer.rows.forEach((freelancer, index) => {
        console.log(`\n${index + 1}. ${freelancer.user_name} (${freelancer.user_email})`);
        console.log(`   Freelancer ID: ${freelancer.freelancer_id}`);
        console.log(`   Total Bids: ${freelancer.bid_count}`);
      });
    }
    
    // 4. Check if there are any accounts with user_type='freelancer'
    const freelancers = await pool.query(`
      SELECT user_id, user_name, user_email, user_type
      FROM accounts
      WHERE user_type = 'freelancer'
      LIMIT 10
    `);
    
    console.log('\n\n=== FREELANCER ACCOUNTS ===');
    console.log('Total freelancers:', freelancers.rows.length);
    freelancers.rows.forEach((f, index) => {
      console.log(`${index + 1}. ${f.user_name} (${f.user_email}) - ID: ${f.user_id}`);
    });
    
    console.log('\n=== DONE ===\n');
    
  } catch (error) {
    console.error('Error checking bids:', error);
  } finally {
    await pool.end();
  }
}

checkBids();
