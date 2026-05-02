import express from "express";
import { ResetController } from "../controllers/reset.controller.js";

const router = express.Router();

router.post("/send-otp", ResetController.sendOtp);
router.post("/verify-otp", ResetController.verifyOtp);
router.post("/reset-password", ResetController.resetPassword);

export default router;
