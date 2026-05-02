import { OnboardingRepo } from "../repositories/onboarding.repo.js";
import { buildMetaDescription, buildMetaTitle, generateUniqueSlug } from "../utils/seo.util.js";
import { sendEmail, emailTemplates } from "../config/email.config.js";
import crypto from "crypto";

export class OnboardingService {
  // ============================
  // STEP 1: SKILLS SELECTION
  // ============================

  static async addSkills(freelancerId, skills) {
    if (!skills || !Array.isArray(skills) || skills.length === 0) {
      throw new Error("Skills array is required");
    }

    if (skills.length > 20) {
      throw new Error("Maximum 20 skills allowed");
    }

    // Validate each skill
    const validSkills = skills.map(skill => {
      if (typeof skill === 'string') {
        return {
          skill_name: skill,
          proficiency_level: 'intermediate',
          years_experience: 0
        };
      }
      return skill;
    });

    const result = await OnboardingRepo.addSkills(freelancerId, validSkills);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 2,
      skills_added: true,
      completed_steps: JSON.stringify([1])
    });

    return result;
  }

  static async getSkills(freelancerId) {
    return await OnboardingRepo.getSkills(freelancerId);
  }

  // ============================
  // STEP 2: CONNECT SOCIAL PROFILES
  // ============================

  static async connectSocialProfile(userId, platform, profileUrl, profileId) {
    const validPlatforms = ['linkedin', 'facebook', 'twitter', 'github', 'instagram'];
    if (!validPlatforms.includes(platform)) {
      throw new Error(`Invalid platform. Must be one of: ${validPlatforms.join(', ')}`);
    }

    const result = await OnboardingRepo.connectSocialProfile(userId, platform, profileUrl, profileId);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 3,
      social_connected: true,
      completed_steps: JSON.stringify([1, 2])
    });

    return result;
  }

  static async skipSocialConnection(userId) {
    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 3,
      social_connected: false,
      completed_steps: JSON.stringify([1, 2])
    });

    return { message: "Social connection skipped" };
  }

  // ============================
  // STEP 3: PROFILE PHOTO & NAME
  // ============================

  static async updateProfilePhoto(freelancerId, photoUrl) {
    if (!photoUrl) {
      throw new Error("Photo URL is required");
    }

    const result = await OnboardingRepo.updateProfilePhoto(freelancerId, photoUrl);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 4,
      profile_photo_added: true,
      completed_steps: JSON.stringify([1, 2, 3])
    });

    return result;
  }

  static async updateUserName(userId, firstName, lastName) {
    if (!firstName || !lastName) {
      throw new Error("First name and last name are required");
    }

    const result = await OnboardingRepo.updateUserName(userId, firstName, lastName);

    // Update onboarding progress (Step 3: Profile Photo & Name)
    // Even if they don't upload a photo, setting name completes the mandatory part of this step
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 4,
      // We don't mark profile_photo_added as true here, but we advance the step
      completed_steps: JSON.stringify([1, 2, 3])
    });

    return result;
  }

  // ============================
  // STEP 4: PROFILE DETAILS
  // ============================

  static async updateProfileDetails(freelancerId, title, bio) {
    if (!title || !bio) {
      throw new Error("Title and bio are required");
    }

    if (bio.length < 50) {
      throw new Error("Bio must be at least 50 characters long");
    }

    const result = await OnboardingRepo.updateProfileDetails(freelancerId, {
      title,
      bio,
      slug: await generateUniqueSlug({
        table: 'freelancer_profiles',
        value: title,
        excludeIdField: 'freelancer_id',
        excludeIdValue: freelancerId,
      }),
      meta_title: buildMetaTitle(title),
      meta_description: buildMetaDescription(bio),
    });

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 6,
      profile_details_added: true,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5])
    });

    return result;
  }

  // ============================
  // STEP 5: LANGUAGES & DATE OF BIRTH
  // ============================

  static async addLanguages(freelancerId, languages) {
    if (!languages || !Array.isArray(languages) || languages.length === 0) {
      throw new Error("Languages array is required");
    }

    // Validate proficiency levels
    const validProficiencyLevels = ['basic', 'conversational', 'fluent', 'native'];
    const validatedLanguages = languages.map(lang => {
      if (typeof lang === 'string') {
        return {
          language_name: lang,
          proficiency_level: 'conversational'
        };
      }
      
      // Normalize proficiency_level
      const proficiency = lang.proficiency_level || lang.proficiency || 'conversational';
      if (!validProficiencyLevels.includes(proficiency)) {
        throw new Error(`Invalid proficiency level "${proficiency}". Must be one of: ${validProficiencyLevels.join(', ')}`);
      }
      
      return {
        ...lang,
        proficiency_level: proficiency
      };
    });

    const result = await OnboardingRepo.addLanguages(freelancerId, validatedLanguages);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 5,
      languages_added: true,
      completed_steps: JSON.stringify([1, 2, 3, 4])
    });

    return result;
  }

  static async addDateOfBirth(userId, dateOfBirth) {
    if (!dateOfBirth) {
      throw new Error("Date of birth is required");
    }

    // Validate age (must be 16+)
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 16) {
      throw new Error("You must be at least 16 years old to register");
    }

    const result = await OnboardingRepo.addDateOfBirth(userId, dateOfBirth);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 5,
      dob_added: true,
      completed_steps: JSON.stringify([1, 2, 3, 4])
    });

    return result;
  }

  // ============================
  // STEP 6: EMAIL VERIFICATION
  // ============================

  static async sendVerificationEmail(userId, email) {
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Set expiration to 30 minutes
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    // Save to database
    const verification = await OnboardingRepo.createEmailVerification(userId, email, code, expiresAt);

    // Send email
    const emailTemplate = emailTemplates.verificationCode(code);
    await sendEmail(email, emailTemplate);

    console.log(`✅ Verification code sent to ${email}: ${code}`);

    return {
      message: "Verification code sent to email",
      verificationId: verification.verification_id,
      // Return code in development for testing
      code: process.env.NODE_ENV === 'development' ? code : undefined
    };
  }

  static async verifyEmail(userId, code) {
    // Increment attempts
    await OnboardingRepo.incrementVerificationAttempts(userId);

    // Verify code
    const verification = await OnboardingRepo.verifyEmailCode(userId, code);

    if (!verification) {
      throw new Error("Invalid or expired verification code");
    }

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 7,
      email_verified: true,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6])
    });

    return {
      message: "Email verified successfully",
      verification
    };
  }

  static async resendVerificationEmail(userId, email) {
    // Check rate limiting (max 5 attempts)
    const latest = await OnboardingRepo.getLatestVerification(userId);
    if (latest && latest.attempts >= 5) {
      throw new Error("Maximum verification attempts exceeded. Please try again later.");
    }

    return await this.sendVerificationEmail(userId, email);
  }

  // ============================
  // STEP 7: PAYMENT VERIFICATION
  // ============================

  static async addPaymentMethod(userId, methodType, accountDetails) {
    const validMethods = ['paypal', 'stripe', 'razorpay', 'bank_transfer', 'wise', 'payoneer'];
    if (!validMethods.includes(methodType)) {
      throw new Error(`Invalid payment method. Must be one of: ${validMethods.join(', ')}`);
    }

    // TODO: Encrypt account details before storing
    const result = await OnboardingRepo.addPaymentMethod(userId, methodType, accountDetails);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 8,
      payment_method_added: true,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7])
    });

    return result;
  }

  static async skipPaymentMethod(userId) {
    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(userId, {
      current_step: 8,
      payment_method_added: false,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7])
    });

    return { message: "Payment method skipped" };
  }

  // ============================
  // STEP 8: MEMBERSHIP SELECTION
  // ============================

  static async selectMembership(freelancerId, planType) {
    const plans = {
      free: {
        planName: 'Free',
        planType: 'free',
        price: 0,
        billingCycle: 'monthly',
        bidCredits: 10,
        features: {
          maxBids: 10,
          profileListing: true,
          basicSupport: true
        }
      },
      plus: {
        planName: 'Plus Membership',
        planType: 'professional',
        price: 29.99,
        billingCycle: 'monthly',
        bidCredits: 100,
        features: {
          maxBids: 100,
          featuredProfile: true,
          prioritySupport: true,
          advancedAnalytics: true,
          customProposals: true
        }
      }
    };

    const plan = plans[planType] || plans.free;

    // Calculate dates
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    const planData = {
      ...plan,
      startDate,
      endDate,
      features: JSON.stringify(plan.features)
    };

    const result = await OnboardingRepo.createSubscription(freelancerId, planData);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 9,
      membership_selected: true,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8])
    });

    return result;
  }

  // ============================
  // STEP 9: WORK EXPERIENCE
  // ============================

  static async addWorkExperience(freelancerId, experiences) {
    if (!experiences || !Array.isArray(experiences) || experiences.length === 0) {
      throw new Error("Experience array is required");
    }

    // Validate each experience
    experiences.forEach((exp, index) => {
      if (!exp.company_name || !exp.job_title || !exp.start_date) {
        throw new Error(`Experience ${index + 1}: Company name, job title, and start date are required`);
      }

      // Validate dates
      const startDate = new Date(exp.start_date);
      if (exp.end_date) {
        const endDate = new Date(exp.end_date);
        if (endDate < startDate) {
          throw new Error(`Experience ${index + 1}: End date cannot be before start date`);
        }
      }
    });

    const result = await OnboardingRepo.addWorkExperience(freelancerId, experiences);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 10,
      experience_added: true,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9])
    });

    return result;
  }

  static async skipWorkExperience(freelancerId) {
    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 10,
      experience_added: false,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9])
    });

    return { message: "Work experience skipped" };
  }

  // ============================
  // STEP 10: PROFESSIONAL REFERENCES
  // ============================

  static async requestReference(freelancerId, referenceEmail, personalMessage) {
    if (!referenceEmail) {
      throw new Error("Reference email is required");
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(referenceEmail)) {
      throw new Error("Invalid email format");
    }

    const referenceData = {
      reference_email: referenceEmail,
      personal_message: personalMessage || ''
    };

    const result = await OnboardingRepo.addReference(freelancerId, referenceData);

    // TODO: Send email to reference
    console.log(`Reference request sent to ${referenceEmail}`);
    // await this.sendReferenceEmail(referenceEmail, personalMessage, result.verification_code);

    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 11,
      references_requested: true,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    });

    return result;
  }

  static async skipReferences(freelancerId) {
    // Update onboarding progress
    await OnboardingRepo.updateOnboardingStep(freelancerId, {
      current_step: 11,
      references_requested: false,
      completed_steps: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    });

    return { message: "References skipped" };
  }

  // ============================
  // COMPLETE ONBOARDING
  // ============================

  static async completeOnboarding(userId) {
    const progress = await OnboardingRepo.getOnboardingProgress(userId);

    if (!progress) {
      throw new Error("Onboarding progress not found");
    }

    // Check if all required steps are completed
    const requiredSteps = {
      skills_added: 'Skills',
      profile_details_added: 'Profile details',
      email_verified: 'Email verification'
    };

    const missingSteps = [];
    for (const [key, name] of Object.entries(requiredSteps)) {
      if (!progress[key]) {
        missingSteps.push(name);
      }
    }

    if (missingSteps.length > 0) {
      throw new Error(`Please complete the following steps: ${missingSteps.join(', ')}`);
    }

    const result = await OnboardingRepo.completeOnboarding(userId);

    return {
      message: "Onboarding completed successfully",
      progress: result
    };
  }

  // ============================
  // GET ONBOARDING STATUS
  // ============================

  static async getOnboardingStatus(userId) {
    let progress = await OnboardingRepo.getOnboardingProgress(userId);

    if (!progress) {
      // Create initial progress
      progress = await OnboardingRepo.createOnboardingProgress(userId);
    }

    return progress;
  }

  // ============================
  // HELPER: SEND EMAIL (TODO: Implement with actual email service)
  // ============================

  static async sendEmail(to, subject, body) {
    // TODO: Implement with nodemailer, sendgrid, or other email service
    console.log(`Sending email to ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${body}`);

    // Example nodemailer implementation:
    /*
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html: body
    });
    */
  }
}
