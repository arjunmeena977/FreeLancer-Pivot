import { pool } from "./src/config/db.js";
import bcrypt from "bcrypt";

async function createClientAccount() {
  try {
    const email = "client@gmail.com";
    const password = "client@123";
    
    // Check if account already exists
    const existingAccount = await pool.query(
      "SELECT * FROM accounts WHERE user_email = $1",
      [email]
    );

    if (existingAccount.rows.length > 0) {
      console.log("✅ Client account already exists:");
      console.log("   Email:", existingAccount.rows[0].user_email);
      console.log("   User Type:", existingAccount.rows[0].user_type);
      console.log("   Name:", existingAccount.rows[0].first_name, existingAccount.rows[0].last_name);
      
      // Check if client profile exists
      const profile = await pool.query(
        "SELECT * FROM client_profiles WHERE client_id = $1",
        [existingAccount.rows[0].user_id]
      );
      
      if (profile.rows.length > 0) {
        console.log("✅ Client profile exists");
      } else {
        console.log("⚠️  Client profile missing - creating one...");
        await pool.query(
          `INSERT INTO client_profiles (client_id, company_name, company_website, industry, company_size, description, location, founded_year)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [existingAccount.rows[0].user_id, null, null, null, null, null, null, null]
        );
        console.log("✅ Client profile created");
      }
      
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create account
    const result = await pool.query(
      `INSERT INTO accounts (user_name, user_email, user_password, first_name, last_name, agree_terms, user_type, is_age_confirmed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      ["clientuser", email, hashedPassword, "Client", "User", true, "client", true]
    );

    console.log("✅ Client account created successfully!");
    console.log("   Email:", result.rows[0].user_email);
    console.log("   Password: client@123");
    console.log("   User Type:", result.rows[0].user_type);

    // Create client profile
    await pool.query(
      `INSERT INTO client_profiles (client_id, company_name, company_website, industry, company_size, description, location, founded_year)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [result.rows[0].user_id, null, null, null, null, null, null, null]
    );

    console.log("✅ Client profile created!");
    console.log("\n🎉 You can now login with:");
    console.log("   Email: client@gmail.com");
    console.log("   Password: client@123");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

createClientAccount();
