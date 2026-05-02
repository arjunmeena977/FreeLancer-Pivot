import express from "express";
import { OnboardingController } from "../controllers/onboarding.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { upload } from "../config/multer.config.js";

export const onboardingRouter = express.Router();

// All onboarding routes require authentication
onboardingRouter.use(authenticateToken);

// ============================
// STEP 1: SKILLS SELECTION
// ============================
onboardingRouter.post("/skills", OnboardingController.addSkills);
onboardingRouter.get("/skills", OnboardingController.getSkills);

// ============================
// STEP 2: CONNECT SOCIAL PROFILES
// ============================
onboardingRouter.post("/social-profile", OnboardingController.connectSocialProfile);
onboardingRouter.post("/social-profile/skip", OnboardingController.skipSocialConnection);

// ============================
// STEP 3: PROFILE PHOTO & NAME
// ============================
onboardingRouter.post("/profile-photo/upload", upload.single("profile_picture"), OnboardingController.uploadProfilePhoto);
onboardingRouter.put("/profile-photo", OnboardingController.updateProfilePhoto);
onboardingRouter.put("/name", OnboardingController.updateUserName);

// ============================
// STEP 4: PROFILE DETAILS
// ============================
onboardingRouter.put("/profile-details", OnboardingController.updateProfileDetails);

// ============================
// STEP 5: LANGUAGES & DATE OF BIRTH
// ============================
onboardingRouter.post("/languages", OnboardingController.addLanguages);
onboardingRouter.post("/date-of-birth", OnboardingController.addDateOfBirth);

// ============================
// STEP 6: EMAIL VERIFICATION
// ============================
onboardingRouter.post("/email/send-verification", OnboardingController.sendVerificationEmail);
onboardingRouter.post("/email/verify", OnboardingController.verifyEmail);
onboardingRouter.post("/email/resend-verification", OnboardingController.resendVerificationEmail);

// ============================
// STEP 7: PAYMENT VERIFICATION
// ============================
onboardingRouter.post("/payment-method", OnboardingController.addPaymentMethod);
onboardingRouter.post("/payment-method/skip", OnboardingController.skipPaymentMethod);

// ============================
// STEP 8: MEMBERSHIP SELECTION
// ============================
onboardingRouter.post("/membership", OnboardingController.selectMembership);

// ============================
// STEP 9: WORK EXPERIENCE
// ============================
onboardingRouter.post("/work-experience", OnboardingController.addWorkExperience);
onboardingRouter.post("/work-experience/skip", OnboardingController.skipWorkExperience);

// ============================
// STEP 10: PROFESSIONAL REFERENCES
// ============================
onboardingRouter.post("/references", OnboardingController.requestReference);
onboardingRouter.post("/references/skip", OnboardingController.skipReferences);

// ============================
// COMPLETE ONBOARDING & GET STATUS
// ============================
onboardingRouter.post("/complete", OnboardingController.completeOnboarding);
onboardingRouter.get("/status", OnboardingController.getOnboardingStatus);
