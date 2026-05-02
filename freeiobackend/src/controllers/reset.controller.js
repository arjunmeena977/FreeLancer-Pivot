import { ResetService } from "../services/reset.service.js";

export class ResetController {

  // SEND OTP
  static async sendOtp(req, res) {
    try {
      const { user_email } = req.body;

      // Validation
      if (!user_email || user_email.trim() === "") {
        return res.status(422).json({
          status: "error",
          message: "Email is required"
        });
      }

      const response = await ResetService.sendOtp({ email: user_email });

     // console.log("[ResetController.sendOtp] OTP sent:", response);

      return res.status(200).json({
        status: "success",
        message: "OTP successfully sent to your email",
        data: response
      });

    } catch (err) {
      return res.status(400).json({
        status: "error",
        message: err.message
      });
    }
  }


  // VERIFY OTP
  static async verifyOtp(req, res) {
    try {
      const { user_email, otp } = req.body;

      // validation
      if (!user_email) {
        return res.status(422).json({
          status: "error",
          message: "Email is required"
        });
      }

      if (!otp) {
        return res.status(422).json({
          status: "error",
          message: "OTP is required"
        });
      }

      const response = await ResetService.verifyOtp(user_email, otp);

      return res.status(200).json({
        status: "success",
        message: "OTP verified successfully",
        data: response
      });

    } catch (err) {
      return res.status(400).json({
        status: "error",
        message: err.message
      });
    }
  }


  // RESET PASSWORD
  static async resetPassword(req, res) {
    try {
      const { user_email, new_password } = req.body;

      // validation
      if (!user_email) {
        return res.status(422).json({
          status: "error",
          message: "Email is required"
        });
      }

      if (!new_password || new_password.length < 6) {
        return res.status(422).json({
          status: "error",
          message: "Password must be at least 6 characters long"
        });
      }

      const response = await ResetService.resetPassword(email, new_password);

      return res.status(200).json({
        status: "success",
        message: "Password reset successfully",
        data: response
      });

    } catch (err) {
      return res.status(400).json({
        status: "error",
        message: err.message
      });
    }
  }
}
