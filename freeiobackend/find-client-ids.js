import { pool } from './src/config/db.js';

async function findClientIds() {
  try {
    console.log('\n=== FINDING CLIENT IDs for testuser and client1 ===\n');
    
    // Find testuser
    const testuser = await pool.query(`
      SELECT user_id, user_name, user_email, user_type
      FROM accounts
      WHERE user_name = 'testuser' OR user_name = 'client1'
    `);
    
    console.log('Found accounts:', testuser.rows);
    
    // Check projects for these users
    for (const user of testuser.rows) {
      console.log(`\n--- ${user.user_name} (${user.user_type}) ---`);
      console.log(`User ID: ${user.user_id}`);
      
      const projects = await pool.query(`
        SELECT project_id, title, status, client_id
        FROM projects
        WHERE client_id = $1
      `, [user.user_id]);
      
      console.log(`Projects as client: ${projects.rows.length}`);
      projects.rows.forEach(p => {
        console.log(`  - ${p.title} (${p.project_id})`);
      });
      
      const bidsReceived = await pool.query(`
        SELECT COUNT(*) as count
        FROM bids b
        INNER JOIN projects p ON b.project_id = p.project_id
        WHERE p.client_id = $1
      `, [user.user_id]);
      
      console.log(`Total bids received: ${bidsReceived.rows[0].count}`);
    }
    
    // Find all clients with actual user_type = 'client'
    console.log('\n\n=== ALL ACCOUNTS (any type) ===');
    const allUsers = await pool.query(`
      SELECT user_id, user_name, user_email, user_type
      FROM accounts
      ORDER BY user_name
      LIMIT 20
    `);
    
    allUsers.rows.forEach(user => {
      console.log(`${user.user_name} (${user.user_email}) - Type: ${user.user_type} - ID: ${user.user_id}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

findClientIds();
