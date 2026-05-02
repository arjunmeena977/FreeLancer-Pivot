import { pool } from './src/config/db.js';

async function checkAccountsTable() {
  try {
    const result = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'accounts' 
      ORDER BY ordinal_position
    `);
    
    console.log('Accounts table columns:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type}`);
    });

    const users = await pool.query('SELECT * FROM accounts LIMIT 2');
    console.log(`\nFound ${users.rows.length} users in accounts table`);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkAccountsTable();
