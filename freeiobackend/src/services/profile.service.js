import { FreelancerProfileRepo } from "../repositories/freelancerProfile.repo.js";
import { AccountRepo } from "../repositories/account.repo.js";
import { SkillRepo } from "../repositories/skill.repo.js";
import { CertificationRepo } from "../repositories/certification.repo.js";
import { LanguageRepo } from "../repositories/language.repo.js";
import { PortfolioRepo } from "../repositories/portfolio.repo.js";
import { EducationRepo } from "../repositories/education.repo.js";
import { WorkExperienceRepo } from "../repositories/workExperience.repo.js";
import { AwardRepo } from "../repositories/award.repo.js";
import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";
import { buildMetaDescription, buildMetaTitle, generateUniqueSlug } from "../utils/seo.util.js";

export class ProfileService {
  static async getProfile(freelancer_id) {
    try {
      const profile = await FreelancerProfileRepo.findByFreelancer(freelancer_id);
      const skills = await SkillRepo.findByFreelancer(freelancer_id);
      const certifications = await CertificationRepo.findByFreelancer(freelancer_id);
      const languages = await LanguageRepo.findByFreelancer(freelancer_id);
      const portfolio = await PortfolioRepo.findByFreelancer(freelancer_id);
      const education = await EducationRepo.findByFreelancer(freelancer_id);
      const workExperience = await WorkExperienceRepo.findByFreelancer(freelancer_id);
      const awards = await AwardRepo.findByFreelancer(freelancer_id);

      return {
        profile: profile || {},
        skills,
        certifications,
        languages,
        portfolio,
        education,
        workExperience,
        awards
      };
    } catch (error) {
      throw new Error(`Failed to get profile: ${error.message}`);
    }
  }

  static async updateProfile(freelancer_id, updates) {
    try {
      const accountUpdates = {};
      const profileUpdates = {};
      const accountFields = ['user_name', 'first_name', 'last_name', 'user_email'];

      for (const [key, value] of Object.entries(updates)) {
        if (accountFields.includes(key)) {
          accountUpdates[key] = value;
        } else if (key === 'tagline') {
          profileUpdates.title = value;
        } else if (key === 'preferred_language' || key === 'preferred_currency') {
          // Ignore for now, these are kept in local storage in frontend
        } else {
          profileUpdates[key] = value;
        }
      }

      if (Object.keys(accountUpdates).length > 0) {
        const setClauses = [];
        const values = [];
        let i = 1;
        for (const [key, val] of Object.entries(accountUpdates)) {
          setClauses.push(`${key} = $${i}`);
          values.push(val);
          i++;
        }
        values.push(freelancer_id);
        const query = `UPDATE accounts SET ${setClauses.join(', ')} WHERE user_id = $${i}`;
        await pool.query(query, values);
      }

      if (Object.keys(profileUpdates).length === 0) {
        return { message: "Account updated successfully" };
      }

      if (profileUpdates.title) {
        profileUpdates.slug = await generateUniqueSlug({
          table: 'freelancer_profiles',
          value: profileUpdates.title,
          excludeIdField: 'freelancer_id',
          excludeIdValue: freelancer_id,
        });
        profileUpdates.meta_title = buildMetaTitle(profileUpdates.title);
      }
      if (profileUpdates.bio) {
        profileUpdates.meta_description = buildMetaDescription(profileUpdates.bio);
      }

      const profile = await FreelancerProfileRepo.update(freelancer_id, profileUpdates);
      return profile;
    } catch (error) {
      throw new Error(`Failed to update profile: ${error.message}`);
    }
  }

  static async updateAccount(user_id, updates) {
    try {
      const account = await AccountRepo.updateAccount({ user_id, ...updates });
      return account;
    } catch (error) {
      throw new Error(`Failed to update account: ${error.message}`);
    }
  }

  // Password change with verification
  static async changePassword(user_id, oldPassword, newPassword) {
    try {
      // Get current password hash - need raw data with password
      const result = await pool.query(
        'SELECT user_id, user_password FROM accounts WHERE user_id = $1',
        [user_id]
      );
      
      if (result.rows.length === 0) {
        throw new Error("User not found");
      }

      const user = result.rows[0];

      // Verify old password
      const isValid = await bcrypt.compare(oldPassword, user.user_password);
      if (!isValid) {
        throw new Error("Current password is incorrect");
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await AccountRepo.updatePassword(user_id, hashedPassword);

      return { message: "Password updated successfully" };
    } catch (error) {
      throw new Error(`Failed to change password: ${error.message}`);
    }
  }

  // Skills CRUD
  static async addSkill(freelancer_id, skillData) {
    try {
      const skill = await SkillRepo.create({ freelancer_id, ...skillData });
      return skill;
    } catch (error) {
      throw new Error(`Failed to add skill: ${error.message}`);
    }
  }

  static async updateSkill(skill_id, freelancer_id, updates) {
    try {
      // Verify ownership
      const skill = await SkillRepo.findById(skill_id);
      if (!skill || skill.freelancer_id !== freelancer_id) {
        throw new Error("Skill not found or unauthorized");
      }
      const updated = await SkillRepo.update(skill_id, updates);
      return updated;
    } catch (error) {
      throw new Error(`Failed to update skill: ${error.message}`);
    }
  }

  static async deleteSkill(skill_id, freelancer_id) {
    try {
      // Verify ownership
      const skill = await SkillRepo.findById(skill_id);
      if (!skill || skill.freelancer_id !== freelancer_id) {
        throw new Error("Skill not found or unauthorized");
      }
      await SkillRepo.delete(skill_id);
      return { message: "Skill deleted successfully" };
    } catch (error) {
      throw new Error(`Failed to delete skill: ${error.message}`);
    }
  }

  // Education CRUD
  static async addEducation(freelancer_id, educationData) {
    try {
      const education = await EducationRepo.create({ freelancer_id, ...educationData });
      return education;
    } catch (error) {
      throw new Error(`Failed to add education: ${error.message}`);
    }
  }

  static async updateEducation(education_id, freelancer_id, updates) {
    try {
      const education = await EducationRepo.verifyOwnership(education_id, freelancer_id);
      if (!education) {
        throw new Error("Education record not found or unauthorized");
      }
      const updated = await EducationRepo.update(education_id, updates);
      return updated;
    } catch (error) {
      throw new Error(`Failed to update education: ${error.message}`);
    }
  }

  static async deleteEducation(education_id, freelancer_id) {
    try {
      const education = await EducationRepo.verifyOwnership(education_id, freelancer_id);
      if (!education) {
        throw new Error("Education record not found or unauthorized");
      }
      await EducationRepo.delete(education_id);
      return { message: "Education deleted successfully" };
    } catch (error) {
      throw new Error(`Failed to delete education: ${error.message}`);
    }
  }

  // Work Experience CRUD
  static async addWorkExperience(freelancer_id, experienceData) {
    try {
      const experience = await WorkExperienceRepo.create({ freelancer_id, ...experienceData });
      return experience;
    } catch (error) {
      throw new Error(`Failed to add work experience: ${error.message}`);
    }
  }

  static async updateWorkExperience(experience_id, freelancer_id, updates) {
    try {
      const experience = await WorkExperienceRepo.verifyOwnership(experience_id, freelancer_id);
      if (!experience) {
        throw new Error("Work experience record not found or unauthorized");
      }
      const updated = await WorkExperienceRepo.update(experience_id, updates);
      return updated;
    } catch (error) {
      throw new Error(`Failed to update work experience: ${error.message}`);
    }
  }

  static async deleteWorkExperience(experience_id, freelancer_id) {
    try {
      const experience = await WorkExperienceRepo.verifyOwnership(experience_id, freelancer_id);
      if (!experience) {
        throw new Error("Work experience record not found or unauthorized");
      }
      await WorkExperienceRepo.delete(experience_id);
      return { message: "Work experience deleted successfully" };
    } catch (error) {
      throw new Error(`Failed to delete work experience: ${error.message}`);
    }
  }

  // Awards CRUD
  static async addAward(freelancer_id, awardData) {
    try {
      const award = await AwardRepo.create({ freelancer_id, ...awardData });
      return award;
    } catch (error) {
      throw new Error(`Failed to add award: ${error.message}`);
    }
  }

  static async updateAward(award_id, freelancer_id, updates) {
    try {
      const award = await AwardRepo.verifyOwnership(award_id, freelancer_id);
      if (!award) {
        throw new Error("Award record not found or unauthorized");
      }
      const updated = await AwardRepo.update(award_id, updates);
      return updated;
    } catch (error) {
      throw new Error(`Failed to update award: ${error.message}`);
    }
  }

  static async deleteAward(award_id, freelancer_id) {
    try {
      const award = await AwardRepo.verifyOwnership(award_id, freelancer_id);
      if (!award) {
        throw new Error("Award record not found or unauthorized");
      }
      await AwardRepo.delete(award_id);
      return { message: "Award deleted successfully" };
    } catch (error) {
      throw new Error(`Failed to delete award: ${error.message}`);
    }
  }
}
