import { pool } from './src/config/db.js';

async function checkColumns() {
  try {
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'freelancer_languages' 
      ORDER BY ordinal_position
    `);
    
    console.log('Columns in freelancer_languages table:');
    console.log(result.rows);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkColumns();
