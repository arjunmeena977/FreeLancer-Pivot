import { pool } from "./src/config/db.js";
import bcrypt from "bcrypt";

async function resetClientPassword() {
  try {
    const email = "client@gmail.com";
    const newPassword = "client@123";
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update the password
    const result = await pool.query(
      "UPDATE accounts SET user_password = $1 WHERE user_email = $2 RETURNING user_email, user_type",
      [hashedPassword, email]
    );
    
    if (result.rows.length > 0) {
      console.log("✅ Password reset successful!");
      console.log("   Email:", result.rows[0].user_email);
      console.log("   Password: client@123");
      console.log("   User Type:", result.rows[0].user_type);
      console.log("\n🎉 You can now login with these credentials!");
    } else {
      console.log("❌ Account not found");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

resetClientPassword();
