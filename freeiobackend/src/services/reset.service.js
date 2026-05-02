import { ResetRepo } from "../repositories/reset.repo.js";
import { AccountRepo } from "../repositories/account.repo.js";
import { EmailService } from "./email.service.js";
import { hash } from "bcrypt";
import { pool } from "../config/db.js";

export class ResetService {

  // ================================
  // SEND OTP
  // ================================
  static async sendOtp({ email }) {

    email = email.toLowerCase().trim();   // <-- ADD HERE

    const user = await AccountRepo.findByEmail(email);
    if (!user) throw new Error("Email not found");

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete old OTP
    await ResetRepo.deleteOldOtp(email);

    await ResetRepo.createOtp({ email, otp, expires_at });

    console.log("RESET OTP (temporary):", otp);

    // Send OTP email
    try {
      await EmailService.sendPasswordResetOTP(
        email,
        otp,
        user.first_name || user.user_name
      );
      console.log("[ResetService.sendOtp]: Password reset email sent");
    } catch (emailError) {
      console.error("[ResetService.sendOtp]: Email failed:", emailError.message);
      // Don't fail the OTP generation if email fails
    }

    return { message: "OTP sent to email", otp };
  }

  // ================================
  // VERIFY OTP
  // ================================
  static async verifyOtp(email, otp) {
    
    email = email.toLowerCase().trim();  // <-- ADD HERE

    const found = await ResetRepo.findOtp(email);
    if (!found) throw new Error("OTP not found");

    if (found.otp !== otp) throw new Error("Invalid OTP");

    if (new Date(found.expires_at) < new Date()) {
      throw new Error("OTP expired");
    }

    return { message: "OTP verified successfully" };
  }

  // ================================
  // RESET PASSWORD
  // ================================
  static async resetPassword(email, newPassword) {

    email = email.toLowerCase().trim();  // <-- ADD HERE

    const hashed = await hash(newPassword, 10);

    const result = await pool.query(
      `UPDATE accounts 
       SET user_password = $1, updated_date = CURRENT_TIMESTAMP 
       WHERE user_email = $2
       RETURNING first_name, user_name`,
      [hashed, email]
    );

    await ResetRepo.deleteOtp(email);

    // Send success confirmation email
    try {
      const user = result.rows[0];
      await EmailService.sendPasswordResetSuccess(
        email,
        user.first_name || user.user_name
      );
      console.log("[ResetService.resetPassword]: Success email sent");
    } catch (emailError) {
      console.error("[ResetService.resetPassword]: Email failed:", emailError.message);
    }

    return { message: "Password reset successfully" };
  }
}
