import { pool } from './src/config/db.js';

async function checkClientBids() {
  try {
    console.log('\n=== CHECKING CLIENT PROJECTS AND BIDS ===\n');
    
    // 1. Get all clients
    const clients = await pool.query(`
      SELECT user_id, user_name, user_email
      FROM accounts
      WHERE user_type = 'client'
      LIMIT 10
    `);
    
    console.log('Total clients:', clients.rows.length);
    
    // 2. For each client, check their projects and bids
    for (const client of clients.rows) {
      console.log(`\n--- Client: ${client.user_name} (${client.user_email}) ---`);
      console.log(`Client ID: ${client.user_id}`);
      
      // Get client's projects
      const projects = await pool.query(`
        SELECT project_id, title, status
        FROM projects
        WHERE client_id = $1
      `, [client.user_id]);
      
      console.log(`Total Projects: ${projects.rows.length}`);
      
      if (projects.rows.length > 0) {
        for (const project of projects.rows) {
          // Get bids for each project
          const bids = await pool.query(`
            SELECT COUNT(*) as bid_count
            FROM bids
            WHERE project_id = $1
          `, [project.project_id]);
          
          const bidCount = bids.rows[0].bid_count;
          if (bidCount > 0) {
            console.log(`  - ${project.title} (${project.status}): ${bidCount} bids`);
          }
        }
      }
      
      // Get total bids for all client's projects
      const totalBids = await pool.query(`
        SELECT COUNT(*) as total_bids
        FROM bids b
        INNER JOIN projects p ON b.project_id = p.project_id
        WHERE p.client_id = $1
      `, [client.user_id]);
      
      console.log(`Total Bids Received: ${totalBids.rows[0].total_bids}`);
    }
    
    // 3. Show which projects have bids
    console.log('\n\n=== PROJECTS WITH BIDS ===');
    const projectsWithBids = await pool.query(`
      SELECT 
        p.project_id,
        p.title as project_title,
        p.client_id,
        a.user_name as client_name,
        COUNT(b.bid_id) as bid_count
      FROM projects p
      LEFT JOIN bids b ON p.project_id = b.project_id
      LEFT JOIN accounts a ON p.client_id = a.user_id
      GROUP BY p.project_id, p.title, p.client_id, a.user_name
      HAVING COUNT(b.bid_id) > 0
      ORDER BY bid_count DESC
    `);
    
    if (projectsWithBids.rows.length === 0) {
      console.log('No projects have received bids yet.');
    } else {
      projectsWithBids.rows.forEach((project, index) => {
        console.log(`\n${index + 1}. Project: ${project.project_title}`);
        console.log(`   Client: ${project.client_name} (${project.client_id})`);
        console.log(`   Bids: ${project.bid_count}`);
      });
    }
    
    console.log('\n=== DONE ===\n');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

checkClientBids();
