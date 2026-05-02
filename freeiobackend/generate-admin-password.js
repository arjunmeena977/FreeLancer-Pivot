// Generate bcrypt hashed password for admin users
// Usage: node generate-admin-password.js [password]

import bcrypt from 'bcrypt';

const password = process.argv[2] || 'admin123';
const saltRounds = 10;

async function generateHash() {
  try {
    const hash = await bcrypt.hash(password, saltRounds);
    console.log('\n✅ Password hashed successfully!\n');
    console.log('Original Password:', password);
    console.log('Hashed Password:', hash);
    console.log('\nUse this hash in your SQL INSERT statements or Postman requests.\n');
    console.log('Example SQL:');
    console.log(`INSERT INTO accounts (user_name, user_email, user_password, first_name, last_name, agree_terms, user_type, admin_role, is_age_confirmed)`);
    console.log(`VALUES ('admin', 'admin@example.com', '${hash}', 'Admin', 'User', true, 'admin', 'super_admin', true);`);
    console.log('');
  } catch (error) {
    console.error('❌ Error generating hash:', error);
    process.exit(1);
  }
}

generateHash();
