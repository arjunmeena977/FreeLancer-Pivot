import { ProfileService } from "../services/profile.service.js";

export class ProfileController {
  static async getProfile(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      
      const profile = await ProfileService.getProfile(freelancer_id);
      
      return res.status(200).json(profile);
    } catch (error) {
      console.error("[ProfileController.getProfile]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateProfile(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const updates = req.body;
      
      const profile = await ProfileService.updateProfile(freelancer_id, updates);
      
      return res.status(200).json(profile);
    } catch (error) {
      console.error("[ProfileController.updateProfile]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateAccount(req, res) {
    try {
      const user_id = req.user.user_id;
      const updates = req.body;
      
      const account = await ProfileService.updateAccount(user_id, updates);
      
      return res.status(200).json(account);
    } catch (error) {
      console.error("[ProfileController.updateAccount]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // Password Change
  static async changePassword(req, res) {
    try {
      const user_id = req.user.user_id;
      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: "Old password and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "New password must be at least 6 characters" });
      }

      const result = await ProfileService.changePassword(user_id, oldPassword, newPassword);
      
      return res.status(200).json(result);
    } catch (error) {
      console.error("[ProfileController.changePassword]:", error);
      // Check if error is due to wrong password
      if (error.message.includes("incorrect")) {
        return res.status(401).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  // Skills CRUD
  static async addSkill(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const skillData = req.body;
      
      const skill = await ProfileService.addSkill(freelancer_id, skillData);
      
      return res.status(201).json(skill);
    } catch (error) {
      console.error("[ProfileController.addSkill]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateSkill(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { skill_id } = req.params;
      const updates = req.body;
      
      const skill = await ProfileService.updateSkill(skill_id, freelancer_id, updates);
      
      return res.status(200).json(skill);
    } catch (error) {
      console.error("[ProfileController.updateSkill]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteSkill(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { skill_id } = req.params;
      
      const result = await ProfileService.deleteSkill(skill_id, freelancer_id);
      
      return res.status(200).json(result);
    } catch (error) {
      console.error("[ProfileController.deleteSkill]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  // Education CRUD
  static async addEducation(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const educationData = req.body;
      
      const education = await ProfileService.addEducation(freelancer_id, educationData);
      
      return res.status(201).json(education);
    } catch (error) {
      console.error("[ProfileController.addEducation]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateEducation(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { education_id } = req.params;
      const updates = req.body;
      
      const education = await ProfileService.updateEducation(education_id, freelancer_id, updates);
      
      return res.status(200).json(education);
    } catch (error) {
      console.error("[ProfileController.updateEducation]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteEducation(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { education_id } = req.params;
      
      const result = await ProfileService.deleteEducation(education_id, freelancer_id);
      
      return res.status(200).json(result);
    } catch (error) {
      console.error("[ProfileController.deleteEducation]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  // Work Experience CRUD
  static async addWorkExperience(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const experienceData = req.body;
      
      const experience = await ProfileService.addWorkExperience(freelancer_id, experienceData);
      
      return res.status(201).json(experience);
    } catch (error) {
      console.error("[ProfileController.addWorkExperience]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateWorkExperience(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { experience_id } = req.params;
      const updates = req.body;
      
      const experience = await ProfileService.updateWorkExperience(experience_id, freelancer_id, updates);
      
      return res.status(200).json(experience);
    } catch (error) {
      console.error("[ProfileController.updateWorkExperience]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteWorkExperience(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { experience_id } = req.params;
      
      const result = await ProfileService.deleteWorkExperience(experience_id, freelancer_id);
      
      return res.status(200).json(result);
    } catch (error) {
      console.error("[ProfileController.deleteWorkExperience]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  // Awards CRUD
  static async addAward(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const awardData = req.body;
      
      const award = await ProfileService.addAward(freelancer_id, awardData);
      
      return res.status(201).json(award);
    } catch (error) {
      console.error("[ProfileController.addAward]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateAward(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { award_id } = req.params;
      const updates = req.body;
      
      const award = await ProfileService.updateAward(award_id, freelancer_id, updates);
      
      return res.status(200).json(award);
    } catch (error) {
      console.error("[ProfileController.updateAward]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteAward(req, res) {
    try {
      const freelancer_id = req.user.user_id;
      const { award_id } = req.params;
      
      const result = await ProfileService.deleteAward(award_id, freelancer_id);
      
      return res.status(200).json(result);
    } catch (error) {
      console.error("[ProfileController.deleteAward]:", error);
      if (error.message.includes("unauthorized")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }
}
