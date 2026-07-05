import { pool } from './src/config/db.js';
import bcrypt from 'bcrypt';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function listUsers() {
  const res = await pool.query('SELECT user_id, user_name, user_email, user_type, admin_role FROM accounts ORDER BY created_date DESC');
  console.log('\n--- Current Users in Database ---');
  res.rows.forEach((u, i) => {
    console.log(`${i + 1}. [${u.user_type.toUpperCase()}${u.admin_role ? ' / ' + u.admin_role : ''}] Name: ${u.user_name} | Email: ${u.user_email} | ID: ${u.user_id}`);
  });
  console.log('---------------------------------\n');
  return res.rows;
}

async function createSuperAdmin() {
  console.log('\n--- Create New Super Admin ---');
  const email = await question('Enter Email: ');
  const username = await question('Enter Username: ');
  const password = await question('Enter Password: ');
  const firstName = await question('Enter First Name: ');
  const lastName = await question('Enter Last Name: ');

  if (!email || !username || !password || !firstName || !lastName) {
    console.log('❌ All fields are required!');
    return;
  }

  try {
    // Check existing
    const existing = await pool.query('SELECT * FROM accounts WHERE user_email = $1', [email]);
    if (existing.rows.length > 0) {
      console.log(`❌ User with email ${email} already exists! Use promote option instead.`);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO accounts (user_name, user_email, user_password, first_name, last_name, agree_terms, user_type, admin_role, is_age_confirmed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING user_id, user_name, user_email`,
      [username, email, hashedPassword, firstName, lastName, true, 'admin', 'super_admin', true]
    );

    console.log(`\n✅ Super Admin account created successfully!`);
    console.log(`   ID: ${result.rows[0].user_id}`);
    console.log(`   Username: ${result.rows[0].user_name}`);
    console.log(`   Email: ${result.rows[0].user_email}`);
  } catch (error) {
    console.error('❌ Error creating Super Admin:', error.message);
  }
}

async function promoteToSuperAdmin() {
  console.log('\n--- Promote Existing User to Super Admin ---');
  const email = await question('Enter User Email to Promote: ');
  if (!email) {
    console.log('❌ Email is required!');
    return;
  }

  try {
    const existing = await pool.query('SELECT * FROM accounts WHERE user_email = $1', [email]);
    if (existing.rows.length === 0) {
      console.log(`❌ User with email ${email} not found!`);
      return;
    }

    const user = existing.rows[0];
    await pool.query(
      `UPDATE accounts 
       SET user_type = 'admin', admin_role = 'super_admin', updated_date = NOW() 
       WHERE user_id = $1`,
      [user.user_id]
    );

    console.log(`\n✅ Successfully promoted ${user.user_name} (${email}) to Super Admin!`);
    console.log(`   Previous User Type: ${user.user_type}`);
    console.log(`   New User Type: admin`);
    console.log(`   New Admin Role: super_admin`);
  } catch (error) {
    console.error('❌ Error promoting user:', error.message);
  }
}

async function demoteFromAdmin() {
  console.log('\n--- Demote Admin to Regular User ---');
  const email = await question('Enter Admin Email to Demote: ');
  if (!email) {
    console.log('❌ Email is required!');
    return;
  }

  try {
    const existing = await pool.query('SELECT * FROM accounts WHERE user_email = $1', [email]);
    if (existing.rows.length === 0) {
      console.log(`❌ User with email ${email} not found!`);
      return;
    }

    const user = existing.rows[0];
    if (user.user_type !== 'admin' && user.user_type !== 'subadmin') {
      console.log(`❌ User ${user.user_name} is not an admin (current type: ${user.user_type})`);
      return;
    }

    const newType = await question('Enter new user type (client or freelancer): ');
    if (newType !== 'client' && newType !== 'freelancer') {
      console.log('❌ Invalid type! Must be "client" or "freelancer".');
      return;
    }

    await pool.query(
      `UPDATE accounts 
       SET user_type = $1, admin_role = NULL, updated_date = NOW() 
       WHERE user_id = $2`,
      [newType, user.user_id]
    );

    console.log(`\n✅ Successfully demoted ${user.user_name} (${email}) to ${newType}!`);
  } catch (error) {
    console.error('❌ Error demoting user:', error.message);
  }
}

async function main() {
  try {
    while (true) {
      console.log('=== FreeIO Admin & User Management Tool ===');
      console.log('1. List all users');
      console.log('2. Create a new Super Admin account');
      console.log('3. Promote an existing user to Super Admin');
      console.log('4. Demote an admin to client/freelancer');
      console.log('5. Exit');
      
      const choice = await question('\nChoose an option (1-5): ');
      switch (choice.trim()) {
        case '1':
          await listUsers();
          break;
        case '2':
          await createSuperAdmin();
          break;
        case '3':
          await promoteToSuperAdmin();
          break;
        case '4':
          await demoteFromAdmin();
          break;
        case '5':
          console.log('Goodbye!');
          rl.close();
          process.exit(0);
        default:
          console.log('❌ Invalid option. Please enter 1-5.');
      }
      console.log('\n');
    }
  } catch (error) {
    console.error('Error:', error);
    rl.close();
    process.exit(1);
  }
}

main();
