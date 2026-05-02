import { OnboardingService } from "../services/onboarding.service.js";
import { SeoRepo } from "../repositories/seo.repo.js";
import { optimizeImageAltText } from "../utils/seo.util.js";

export class OnboardingController {
  // ============================
  // STEP 1: SKILLS SELECTION
  // ============================

  static async addSkills(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { skills } = req.body;

      if (!skills || !Array.isArray(skills)) {
        return res.status(400).json({
          error: "Skills array is required",
          example: {
            skills: ["JavaScript", "React", "Node.js"]
          }
        });
      }

      const result = await OnboardingService.addSkills(freelancerId, skills);

      return res.status(200).json({
        message: "Skills added successfully",
        data: result
      });
    } catch (error) {
      console.error("Add skills error:", error);
      return res.status(500).json({
        error: error.message || "Failed to add skills"
      });
    }
  }

  static async getSkills(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const skills = await OnboardingService.getSkills(freelancerId);

      return res.status(200).json({
        data: skills
      });
    } catch (error) {
      console.error("Get skills error:", error);
      return res.status(500).json({
        error: error.message || "Failed to get skills"
      });
    }
  }

  // ============================
  // STEP 2: CONNECT SOCIAL PROFILES
  // ============================

  static async connectSocialProfile(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const { platform, profile_url, profile_id } = req.body;

      if (!platform) {
        return res.status(400).json({
          error: "Platform is required",
          allowedPlatforms: ['linkedin', 'facebook', 'twitter', 'github', 'instagram']
        });
      }

      const result = await OnboardingService.connectSocialProfile(
        userId,
        platform,
        profile_url,
        profile_id
      );

      return res.status(200).json({
        message: "Social profile connected successfully",
        data: result
      });
    } catch (error) {
      console.error("Connect social profile error:", error);
      return res.status(500).json({
        error: error.message || "Failed to connect social profile"
      });
    }
  }

  static async skipSocialConnection(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const result = await OnboardingService.skipSocialConnection(userId);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Skip social connection error:", error);
      return res.status(500).json({
        error: error.message || "Failed to skip social connection"
      });
    }
  }

  // ============================
  // STEP 3: PROFILE PHOTO & NAME
  // ============================

  static async updateProfilePhoto(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { photo_url } = req.body;

      if (!photo_url) {
        return res.status(400).json({
          error: "Photo URL is required"
        });
      }

      const result = await OnboardingService.updateProfilePhoto(freelancerId, photo_url);

      return res.status(200).json({
        message: "Profile photo updated successfully",
        data: result
      });
    } catch (error) {
      console.error("Update profile photo error:", error);
      return res.status(500).json({
        error: error.message || "Failed to update profile photo"
      });
    }
  }

  static async uploadProfilePhoto(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // Construct the public URL
      // req.file.path e.g., "uploads/profiles/123.jpg"
      // We want to return "/uploads/profiles/123.jpg"
      const photoUrl = `/${req.file.path.replace(/\\/g, "/")}`;
      const freelancerId = req.user?.user_id || req.user?.id || null;
      const altText = optimizeImageAltText({
        originalName: req.file.originalname,
        fieldName: "profile photo",
        contextLabel: req.user?.user_name || "Freelancer",
      });

      if (freelancerId) {
        await SeoRepo.upsertMediaAsset({
          file_path: photoUrl,
          alt_text: altText,
          entity_type: "freelancer_profile",
          entity_id: freelancerId,
          field_name: "profile_photo",
          original_name: req.file.originalname,
          created_by: freelancerId,
        });
      }

      return res.status(200).json({
        message: "Photo uploaded successfully",
        data: {
          photo_url: photoUrl,
          alt_text: altText,
        }
      });
    } catch (error) {
      console.error("Upload profile photo error:", error);
      return res.status(500).json({
        error: error.message || "Failed to upload profile photo"
      });
    }
  }

  static async updateUserName(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const { first_name, last_name } = req.body;

      if (!first_name || !last_name) {
        return res.status(400).json({
          error: "First name and last name are required"
        });
      }

      const result = await OnboardingService.updateUserName(userId, first_name, last_name);

      return res.status(200).json({
        message: "Name updated successfully",
        data: result
      });
    } catch (error) {
      console.error("Update user name error:", error);
      return res.status(500).json({
        error: error.message || "Failed to update name"
      });
    }
  }

  // ============================
  // STEP 4: PROFILE DETAILS
  // ============================

  static async updateProfileDetails(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { title, bio } = req.body;

      if (!title || !bio) {
        return res.status(400).json({
          error: "Title and bio are required"
        });
      }

      if (bio.length < 50) {
        return res.status(400).json({
          error: "Bio must be at least 50 characters long"
        });
      }

      const result = await OnboardingService.updateProfileDetails(freelancerId, title, bio);

      return res.status(200).json({
        message: "Profile details updated successfully",
        data: result
      });
    } catch (error) {
      console.error("Update profile details error:", error);
      return res.status(500).json({
        error: error.message || "Failed to update profile details"
      });
    }
  }

  // ============================
  // STEP 5: LANGUAGES & DATE OF BIRTH
  // ============================

  static async addLanguages(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { languages } = req.body;

      if (!languages || !Array.isArray(languages)) {
        return res.status(400).json({
          error: "Languages array is required",
          example: {
            languages: [
              { language_name: "English", proficiency_level: "native" },
              { language_name: "Spanish", proficiency_level: "fluent" }
            ]
          }
        });
      }

      const result = await OnboardingService.addLanguages(freelancerId, languages);

      return res.status(200).json({
        message: "Languages added successfully",
        data: result
      });
    } catch (error) {
      console.error("Add languages error:", error);
      return res.status(500).json({
        error: error.message || "Failed to add languages"
      });
    }
  }

  static async addDateOfBirth(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const { date_of_birth } = req.body;

      if (!date_of_birth) {
        return res.status(400).json({
          error: "Date of birth is required",
          format: "YYYY-MM-DD"
        });
      }

      const result = await OnboardingService.addDateOfBirth(userId, date_of_birth);

      return res.status(200).json({
        message: "Date of birth added successfully",
        data: result
      });
    } catch (error) {
      console.error("Add date of birth error:", error);
      return res.status(500).json({
        error: error.message || "Failed to add date of birth"
      });
    }
  }

  // ============================
  // STEP 6: EMAIL VERIFICATION
  // ============================

  static async sendVerificationEmail(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const email = req.user.user_email;

      const result = await OnboardingService.sendVerificationEmail(userId, email);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Send verification email error:", error);
      return res.status(500).json({
        error: error.message || "Failed to send verification email"
      });
    }
  }

  static async verifyEmail(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const { code } = req.body;

      if (!code) {
        return res.status(400).json({
          error: "Verification code is required"
        });
      }

      const result = await OnboardingService.verifyEmail(userId, code);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Verify email error:", error);
      return res.status(400).json({
        error: error.message || "Failed to verify email"
      });
    }
  }

  static async resendVerificationEmail(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const email = req.user.user_email;

      const result = await OnboardingService.resendVerificationEmail(userId, email);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Resend verification email error:", error);
      return res.status(500).json({
        error: error.message || "Failed to resend verification email"
      });
    }
  }

  // ============================
  // STEP 7: PAYMENT VERIFICATION
  // ============================

  static async addPaymentMethod(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const { method_type, account_details } = req.body;

      if (!method_type) {
        return res.status(400).json({
          error: "Payment method type is required",
          allowedMethods: ['paypal', 'stripe', 'razorpay', 'bank_transfer', 'wise', 'payoneer']
        });
      }

      const result = await OnboardingService.addPaymentMethod(userId, method_type, account_details);

      return res.status(200).json({
        message: "Payment method added successfully",
        data: result
      });
    } catch (error) {
      console.error("Add payment method error:", error);
      return res.status(500).json({
        error: error.message || "Failed to add payment method"
      });
    }
  }

  static async skipPaymentMethod(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const result = await OnboardingService.skipPaymentMethod(userId);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Skip payment method error:", error);
      return res.status(500).json({
        error: error.message || "Failed to skip payment method"
      });
    }
  }

  // ============================
  // STEP 8: MEMBERSHIP SELECTION
  // ============================

  static async selectMembership(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { plan_type } = req.body;

      // Default to free if not specified
      const planType = plan_type || 'free';

      const result = await OnboardingService.selectMembership(freelancerId, planType);

      return res.status(200).json({
        message: "Membership plan selected successfully",
        data: result
      });
    } catch (error) {
      console.error("Select membership error:", error);
      return res.status(500).json({
        error: error.message || "Failed to select membership"
      });
    }
  }

  // ============================
  // STEP 9: WORK EXPERIENCE
  // ============================

  static async addWorkExperience(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { experiences } = req.body;

      if (!experiences || !Array.isArray(experiences)) {
        return res.status(400).json({
          error: "Experiences array is required",
          example: {
            experiences: [
              {
                company_name: "Company Name",
                job_title: "Job Title",
                location: "City, Country",
                start_date: "2020-01-01",
                end_date: "2022-01-01",
                is_current: false,
                description: "Job description",
                skills_used: ["JavaScript", "React"]
              }
            ]
          }
        });
      }

      const result = await OnboardingService.addWorkExperience(freelancerId, experiences);

      return res.status(200).json({
        message: "Work experience added successfully",
        data: result
      });
    } catch (error) {
      console.error("Add work experience error:", error);
      return res.status(500).json({
        error: error.message || "Failed to add work experience"
      });
    }
  }

  static async skipWorkExperience(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const result = await OnboardingService.skipWorkExperience(freelancerId);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Skip work experience error:", error);
      return res.status(500).json({
        error: error.message || "Failed to skip work experience"
      });
    }
  }

  // ============================
  // STEP 10: PROFESSIONAL REFERENCES
  // ============================

  static async requestReference(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const { reference_email, personal_message } = req.body;

      if (!reference_email) {
        return res.status(400).json({
          error: "Reference email is required"
        });
      }

      const result = await OnboardingService.requestReference(
        freelancerId,
        reference_email,
        personal_message
      );

      return res.status(200).json({
        message: "Reference request sent successfully",
        data: result
      });
    } catch (error) {
      console.error("Request reference error:", error);
      return res.status(500).json({
        error: error.message || "Failed to request reference"
      });
    }
  }

  static async skipReferences(req, res) {
    try {
      const freelancerId = req.user.user_id || req.user.id;
      const result = await OnboardingService.skipReferences(freelancerId);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Skip references error:", error);
      return res.status(500).json({
        error: error.message || "Failed to skip references"
      });
    }
  }

  // ============================
  // COMPLETE ONBOARDING
  // ============================

  static async completeOnboarding(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const result = await OnboardingService.completeOnboarding(userId);

      return res.status(200).json(result);
    } catch (error) {
      console.error("Complete onboarding error:", error);
      return res.status(400).json({
        error: error.message || "Failed to complete onboarding"
      });
    }
  }

  // ============================
  // GET ONBOARDING STATUS
  // ============================

  static async getOnboardingStatus(req, res) {
    try {
      const userId = req.user.user_id || req.user.id;
      const status = await OnboardingService.getOnboardingStatus(userId);

      return res.status(200).json({
        data: status
      });
    } catch (error) {
      console.error("Get onboarding status error:", error);
      return res.status(500).json({
        error: error.message || "Failed to get onboarding status"
      });
    }
  }
}
