import {
  ProjectService,
  BidService,
  PortfolioService,
  SkillService,
  CertificationService,
  LanguageService,
  WalletService,
  WithdrawalService,
  SubscriptionService,
  AnalyticsService,
  AssessmentService,
  KYCService,
  DisputeService,
  SettingsService,
  MessageService,
  ProfileService,
  ProjectReactionService
} from "../services/freelancer.service.js";
import { ContestService } from "../services/contest.service.js";

// ============================
// PROJECT CONTROLLER
// ============================
export class ProjectController {
  static async browseProjects(req, res) {
    try {
      const { category, min_budget, max_budget, skills, experience_level, search, limit = 20, offset = 0 } = req.query;
      const user_id = req.user.id;
      
      const filters = {
        category,
        min_budget,
        max_budget,
        skills: skills ? skills.split(',') : undefined,
        experience_level,
        search
      };

      const result = await ProjectService.browseProjects(filters, parseInt(limit), parseInt(offset));
      
      // Get reaction counts and user's reactions for all projects
      const project_ids = result.data.map(p => p.project_id);
      
      if (project_ids.length > 0) {
        const [reactionCounts, userReactions] = await Promise.all([
          ProjectReactionService.getReactionCountsForProjects(project_ids),
          ProjectReactionService.getUserReactionsForProjects(user_id, project_ids)
        ]);
        
        // Add reaction data to each project
        result.data.forEach(project => {
          project.reaction_counts = reactionCounts[project.project_id] || { likes: 0, dislikes: 0 };
          project.user_reaction = userReactions[project.project_id] || null;
        });
      }
      
      return res.status(200).json({
        data: result.data,
        total: result.total,
        limit: result.limit,
        offset: result.offset,
        totalPages: result.totalPages,
        currentPage: Math.floor(result.offset / result.limit) + 1
      });
    } catch (error) {
      console.error("[ProjectController.browseProjects]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const project = await ProjectService.getProjectById(id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      
      return res.status(200).json(project);
    } catch (error) {
      console.error("[ProjectController.getProjectById]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getMatchedProjects(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { limit = 10 } = req.query;
      
      const projects = await ProjectService.getMatchedProjects(freelancer_id, parseInt(limit));
      return res.status(200).json(projects);
    } catch (error) {
      console.error("[ProjectController.getMatchedProjects]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getActiveProjects(req, res) {
    try {
      const freelancer_id = req.user.id;
      const projects = await ProjectService.getActiveProjects(freelancer_id);
      return res.status(200).json(projects);
    } catch (error) {
      console.error("[ProjectController.getActiveProjects]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getProjectMilestones(req, res) {
    try {
      const { id } = req.params;
      const milestones = await ProjectService.getProjectMilestones(id);
      return res.status(200).json(milestones);
    } catch (error) {
      console.error("[ProjectController.getProjectMilestones]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateMilestone(req, res) {
    try {
      const { id, milestoneId } = req.params;
      const updates = req.body;
      
      const milestone = await ProjectService.updateMilestone(milestoneId, updates);
      return res.status(200).json(milestone);
    } catch (error) {
      console.error("[ProjectController.updateMilestone]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getProjectOffers(req, res) {
    try {
      const freelancer_id = req.user.id;
      const offers = await ProjectService.getProjectOffers(freelancer_id);
      return res.status(200).json({ success: true, data: offers });
    } catch (error) {
      console.error("[ProjectController.getProjectOffers]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async acceptProjectOffer(req, res) {
    try {
      const { id } = req.params;
      const freelancer_id = req.user.id;
      
      const updated = await ProjectService.acceptProjectOffer(id, freelancer_id);
      return res.status(200).json({ success: true, message: "Project offer accepted successfully", data: updated });
    } catch (error) {
      console.error("[ProjectController.acceptProjectOffer]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async rejectProjectOffer(req, res) {
    try {
      const { id } = req.params;
      const freelancer_id = req.user.id;
      
      const updated = await ProjectService.rejectProjectOffer(id, freelancer_id);
      return res.status(200).json({ success: true, message: "Project offer rejected successfully", data: updated });
    } catch (error) {
      console.error("[ProjectController.rejectProjectOffer]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}

// ============================
// BID CONTROLLER
// ============================
export class BidController {
  static async createBid(req, res) {
    try {
      const freelancer_id = req.user.id;
      const bid_data = { ...req.body, freelancer_id };
      
      const bid = await BidService.createBid(bid_data);
      return res.status(201).json(bid);
    } catch (error) {
      console.error("[BidController.createBid]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBids(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { status } = req.query;
      
      console.log('[BidController.getBids] Fetching bids for freelancer_id:', freelancer_id, 'status:', status || 'all');
      console.log('[BidController.getBids] User object:', JSON.stringify(req.user));
      
      const bids = await BidService.getBids(freelancer_id, status);
      
      console.log('[BidController.getBids] Found', bids.length, 'bids');
      if (bids.length > 0) {
        console.log('[BidController.getBids] Sample bid:', JSON.stringify(bids[0]));
      }
      
      return res.status(200).json(bids);
    } catch (error) {
      console.error("[BidController.getBids]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBidById(req, res) {
    try {
      const { id } = req.params;
      const bid = await BidService.getBidById(id);
      
      if (!bid) {
        return res.status(404).json({ error: "Bid not found" });
      }
      
      return res.status(200).json(bid);
    } catch (error) {
      console.error("[BidController.getBidById]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateBid(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const bid = await BidService.updateBid(id, updates);
      return res.status(200).json(bid);
    } catch (error) {
      console.error("[BidController.updateBid]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteBid(req, res) {
    try {
      const { id } = req.params;
      await BidService.deleteBid(id);
      return res.status(200).json({ message: "Bid deleted successfully" });
    } catch (error) {
      console.error("[BidController.deleteBid]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBidStats(req, res) {
    try {
      const freelancer_id = req.user.id;
      const stats = await BidService.getBidStats(freelancer_id);
      return res.status(200).json(stats);
    } catch (error) {
      console.error("[BidController.getBidStats]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getProjectBids(req, res) {
    try {
      const { project_id } = req.params;
      console.log("[BidController] Fetching bids for project:", project_id);
      
      const bids = await BidService.getProjectBids(project_id);
      console.log("[BidController] Found bids:", bids.length, "bids");
      console.log("[BidController] Bids data sample:", JSON.stringify(bids[0] || {}, null, 2));
      
      return res.status(200).json(bids);
    } catch (error) {
      console.error("[BidController.getProjectBids]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// PORTFOLIO CONTROLLER
// ============================
export class PortfolioController {
  static async getPortfolio(req, res) {
    try {
      const freelancer_id = req.user.id;
      const portfolio = await PortfolioService.getPortfolio(freelancer_id);
      return res.status(200).json(portfolio);
    } catch (error) {
      console.error("[PortfolioController.getPortfolio]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async createPortfolioItem(req, res) {
    try {
      const freelancer_id = req.user.id;
      const data = { ...req.body, freelancer_id };
      
      const item = await PortfolioService.createPortfolioItem(data);
      return res.status(201).json(item);
    } catch (error) {
      console.error("[PortfolioController.createPortfolioItem]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updatePortfolioItem(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const item = await PortfolioService.updatePortfolioItem(id, updates);
      return res.status(200).json(item);
    } catch (error) {
      console.error("[PortfolioController.updatePortfolioItem]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deletePortfolioItem(req, res) {
    try {
      const { id } = req.params;
      await PortfolioService.deletePortfolioItem(id);
      return res.status(200).json({ message: "Portfolio item deleted successfully" });
    } catch (error) {
      console.error("[PortfolioController.deletePortfolioItem]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// SKILL CONTROLLER
// ============================
export class SkillController {
  static async getSkills(req, res) {
    try {
      const freelancer_id = req.user.id;
      const skills = await SkillService.getSkills(freelancer_id);
      return res.status(200).json(skills);
    } catch (error) {
      console.error("[SkillController.getSkills]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async addSkill(req, res) {
    try {
      const freelancer_id = req.user.id;
      const data = { ...req.body, freelancer_id };
      
      const skill = await SkillService.addSkill(data);
      return res.status(201).json(skill);
    } catch (error) {
      console.error("[SkillController.addSkill]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateSkill(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const skill = await SkillService.updateSkill(id, updates);
      return res.status(200).json(skill);
    } catch (error) {
      console.error("[SkillController.updateSkill]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteSkill(req, res) {
    try {
      const { id } = req.params;
      await SkillService.deleteSkill(id);
      return res.status(200).json({ message: "Skill deleted successfully" });
    } catch (error) {
      console.error("[SkillController.deleteSkill]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}

// Similar pattern for Certification, Language, Wallet, Withdrawal, etc.
// ============================
// CERTIFICATION CONTROLLER
// ============================
export class CertificationController {
  static async getCertifications(req, res) {
    try {
      const freelancer_id = req.user.id;
      const certifications = await CertificationService.getCertifications(freelancer_id);
      return res.status(200).json(certifications);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async addCertification(req, res) {
    try {
      const freelancer_id = req.user.id;
      const data = { ...req.body, freelancer_id };
      const cert = await CertificationService.addCertification(data);
      return res.status(201).json(cert);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateCertification(req, res) {
    try {
      const { id } = req.params;
      const cert = await CertificationService.updateCertification(id, req.body);
      return res.status(200).json(cert);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteCertification(req, res) {
    try {
      const { id } = req.params;
      await CertificationService.deleteCertification(id);
      return res.status(200).json({ message: "Certification deleted successfully" });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// LANGUAGE CONTROLLER
// ============================
export class LanguageController {
  static async getLanguages(req, res) {
    try {
      const freelancer_id = req.user.id;
      const languages = await LanguageService.getLanguages(freelancer_id);
      return res.status(200).json(languages);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async addLanguage(req, res) {
    try {
      const freelancer_id = req.user.id;
      const data = { ...req.body, freelancer_id };
      const language = await LanguageService.addLanguage(data);
      return res.status(201).json(language);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateLanguage(req, res) {
    try {
      const { id } = req.params;
      const language = await LanguageService.updateLanguage(id, req.body);
      return res.status(200).json(language);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteLanguage(req, res) {
    try {
      const { id } = req.params;
      await LanguageService.deleteLanguage(id);
      return res.status(200).json({ message: "Language deleted successfully" });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// WALLET CONTROLLER
// ============================
export class WalletController {
  static async getWallet(req, res) {
    try {
      const freelancer_id = req.user.id;
      const wallet = await WalletService.getWallet(freelancer_id);
      return res.status(200).json(wallet);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getTransactions(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { limit = 50, offset = 0 } = req.query;
      const transactions = await WalletService.getTransactions(freelancer_id, parseInt(limit), parseInt(offset));
      return res.status(200).json(transactions);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getPendingTransactions(req, res) {
    try {
      const freelancer_id = req.user.id;
      const transactions = await WalletService.getPendingTransactions(freelancer_id);
      return res.status(200).json(transactions);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getHeldTransactions(req, res) {
    try {
      const freelancer_id = req.user.id;
      const transactions = await WalletService.getHeldTransactions(freelancer_id);
      return res.status(200).json(transactions);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// WITHDRAWAL CONTROLLER
// ============================
export class WithdrawalController {
  static async requestWithdrawal(req, res) {
    try {
      const freelancer_id = req.user.id;
      const withdrawal = await WithdrawalService.requestWithdrawal(freelancer_id, req.body);
      return res.status(201).json(withdrawal);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getWithdrawals(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { limit = 50, offset = 0 } = req.query;
      const withdrawals = await WithdrawalService.getWithdrawals(freelancer_id, parseInt(limit), parseInt(offset));
      return res.status(200).json(withdrawals);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getWithdrawalById(req, res) {
    try {
      const { id } = req.params;
      const withdrawal = await WithdrawalService.getWithdrawalById(id);
      if (!withdrawal) {
        return res.status(404).json({ error: "Withdrawal not found" });
      }
      return res.status(200).json(withdrawal);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// SUBSCRIPTION CONTROLLER
// ============================
export class SubscriptionController {
  static async getCurrentSubscription(req, res) {
    try {
      const freelancer_id = req.user.id;
      const subscription = await SubscriptionService.getCurrentSubscription(freelancer_id);
      return res.status(200).json(subscription || {});
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getAllPlans(req, res) {
    try {
      const plans = await SubscriptionService.getAllPlans();
      return res.status(200).json(plans);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async upgradeSubscription(req, res) {
    try {
      const freelancer_id = req.user.id;
      const subscription = await SubscriptionService.upgradeSubscription(freelancer_id, req.body);
      return res.status(201).json(subscription);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateAutoRenew(req, res) {
    try {
      const { auto_renew } = req.body;
      const freelancer_id = req.user.id;
      const subscription = await SubscriptionService.getCurrentSubscription(freelancer_id);
      
      if (!subscription) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      const updated = await SubscriptionService.updateAutoRenew(subscription.subscription_id, auto_renew);
      return res.status(200).json(updated);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async cancelSubscription(req, res) {
    try {
      const freelancer_id = req.user.id;
      const cancelled = await SubscriptionService.cancelSubscription(freelancer_id);
      return res.status(200).json({ message: "Subscription cancelled successfully", subscription: cancelled });
    } catch (error) {
      if (error.message === 'No active subscription found') {
        return res.status(404).json({ error: error.message });
      }
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// ANALYTICS CONTROLLER
// ============================
export class AnalyticsController {
  static async getOverview(req, res) {
    try {
      const freelancer_id = req.user.id;
      const overview = await AnalyticsService.getOverview(freelancer_id);
      return res.status(200).json(overview);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBidAnalytics(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { days = 30 } = req.query;
      const analytics = await AnalyticsService.getBidAnalytics(freelancer_id, parseInt(days));
      return res.status(200).json(analytics);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getEarningsAnalytics(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { period = 'monthly' } = req.query;
      const analytics = await AnalyticsService.getEarningsAnalytics(freelancer_id, period);
      return res.status(200).json(analytics);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getRatingAnalytics(req, res) {
    try {
      const freelancer_id = req.user.id;
      const analytics = await AnalyticsService.getRatingAnalytics(freelancer_id);
      return res.status(200).json(analytics);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getCategoryRevenue(req, res) {
    try {
      const freelancer_id = req.user.id;
      const revenue = await AnalyticsService.getCategoryRevenue(freelancer_id);
      return res.status(200).json(revenue);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getSubscriptionUsage(req, res) {
    try {
      const freelancer_id = req.user.id;
      const usage = await AnalyticsService.getSubscriptionUsage(freelancer_id);
      return res.status(200).json(usage);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// ASSESSMENT CONTROLLER
// ============================
export class AssessmentController {
  static async getAvailableAssessments(req, res) {
    try {
      const assessments = await AssessmentService.getAvailableAssessments();
      return res.status(200).json(assessments);
    } catch (error) {
      console.error("[AssessmentController.getAvailableAssessments]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getCompletedAssessments(req, res) {
    try {
      const freelancer_id = req.user?.id || req.user?.user_id;
      if (!freelancer_id) {
        return res.status(401).json({ error: "Unauthorized: missing user id" });
      }

      const assessments = await AssessmentService.getCompletedAssessments(freelancer_id);
      return res.status(200).json(assessments);
    } catch (error) {
      console.error("[AssessmentController.getCompletedAssessments]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async startAssessment(req, res) {
    try {
      const freelancer_id = req.user?.id || req.user?.user_id;
      if (!freelancer_id) {
        return res.status(401).json({ error: "Unauthorized: missing user id" });
      }

      const { id } = req.params;
      const attempt = await AssessmentService.startAssessment(id, freelancer_id);
      return res.status(201).json(attempt);
    } catch (error) {
      console.error("[AssessmentController.startAssessment]:", error);

      let status = 500;
      if (error.message?.includes("Invalid assessment id")) status = 400;
      if (error.message?.includes("Assessment not found")) status = 404;
      if (error.message?.includes("Unauthorized")) status = 401;

      return res.status(status).json({ error: error.message });
    }
  }

  static async submitAssessment(req, res) {
    try {
      const freelancer_id = req.user?.id || req.user?.user_id;
      if (!freelancer_id) {
        return res.status(401).json({ error: "Unauthorized: missing user id" });
      }

      const { id } = req.params;
      const { answers } = req.body;
      const result = await AssessmentService.submitAssessment(id, answers, freelancer_id);
      return res.status(200).json(result);
    } catch (error) {
      console.error("[AssessmentController.submitAssessment]:", error);

      let status = 500;
      if (error.message?.includes("Invalid attempt id")) status = 400;
      if (error.message?.includes("attempt not found")) status = 404;
      if (error.message?.includes("already completed")) status = 409;
      if (error.message?.includes("question set is invalid")) status = 400;
      if (error.message?.includes("Unauthorized")) status = 401;

      return res.status(status).json({ error: error.message });
    }
  }

  static async getCertificate(req, res) {
    try {
      const freelancer_id = req.user?.id || req.user?.user_id;
      if (!freelancer_id) {
        return res.status(401).json({ error: "Unauthorized: missing user id" });
      }

      const { id } = req.params;
      const certificate = await AssessmentService.getCertificate(id, freelancer_id);
      return res.status(200).json(certificate);
    } catch (error) {
      let status = 500;
      if (error.message?.includes("Invalid attempt id")) status = 400;
      if (error.message?.includes("attempt not found")) status = 404;
      if (error.message?.includes("Unauthorized")) status = 401;
      return res.status(status).json({ error: error.message });
    }
  }
}

// ============================
// KYC CONTROLLER
// ============================
export class KYCController {
  static async getKYCStatus(req, res) {
    try {
      const freelancer_id = req.user.id;
      const kyc = await KYCService.getKYCStatus(freelancer_id);
      return res.status(200).json(kyc || { status: 'not_submitted' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async uploadDocuments(req, res) {
    try {
      const freelancer_id = req.user.id;
      const kyc = await KYCService.uploadDocuments(freelancer_id, req.body);
      return res.status(200).json(kyc);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async uploadVideo(req, res) {
    try {
      const freelancer_id = req.user.id;
      const { video_url } = req.body;
      const kyc = await KYCService.uploadVideo(freelancer_id, video_url);
      return res.status(200).json(kyc);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// DISPUTE CONTROLLER
// ============================
export class DisputeController {
  static async getDisputes(req, res) {
    try {
      const user_id = req.user.id;
      const disputes = await DisputeService.getDisputes(user_id);
      return res.status(200).json(disputes);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getDisputeById(req, res) {
    try {
      const { id } = req.params;
      const user_id = req.user.id;
      const dispute = await DisputeService.getDisputeById(id, user_id);
      if (!dispute) {
        return res.status(404).json({ error: "Dispute not found" });
      }
      return res.status(200).json(dispute);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async createDispute(req, res) {
    try {
      const user_id = req.user.id;
      const dispute = await DisputeService.createDispute(req.body, user_id);
      return res.status(201).json(dispute);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async addEvidence(req, res) {
    try {
      const { id } = req.params;
      const { evidence_file } = req.body;
      const user_id = req.user.id;
      const dispute = await DisputeService.addEvidence(id, evidence_file, user_id);
      return res.status(200).json(dispute);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async addEvidenceFiles(req, res) {
    try {
      const { id } = req.params;
      const user_id = req.user.id;
      const files = req.files || [];

      if (!files.length) {
        return res.status(400).json({ error: "No evidence files uploaded" });
      }

      const uploaded = await DisputeService.addEvidenceFiles(id, files, user_id);
      return res.status(201).json({ files: uploaded });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// SETTINGS CONTROLLER
// ============================
export class SettingsController {
  static async getNotificationSettings(req, res) {
    try {
      const freelancer_id = req.user.id;
      const settings = await SettingsService.getNotificationSettings(freelancer_id);
      return res.status(200).json(settings);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateNotificationSettings(req, res) {
    try {
      const freelancer_id = req.user.id;
      const settings = await SettingsService.updateNotificationSettings(freelancer_id, req.body);
      return res.status(200).json(settings);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// MESSAGE CONTROLLER
// ============================
export class MessageController {
  static async getConversations(req, res) {
    try {
      const user_id = req.user.id;
      const conversations = await MessageService.getConversations(user_id);
      return res.status(200).json(conversations);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getMessages(req, res) {
    try {
      const { conversationId } = req.params;
      const { limit = 50, offset = 0 } = req.query;
      const messages = await MessageService.getMessages(conversationId, parseInt(limit), parseInt(offset));
      return res.status(200).json(messages);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async sendMessage(req, res) {
    try {
      const sender_id = req.user.id;
      const data = { ...req.body, sender_id };
      const message = await MessageService.sendMessage(data);
      return res.status(201).json(message);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async markAsRead(req, res) {
    try {
      const { conversationId } = req.params;
      const user_id = req.user.id;
      await MessageService.markAsRead(conversationId, user_id);
      return res.status(200).json({ message: "Marked as read" });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// COMPLETE PROFILE CONTROLLER (UNIFIED API)
// ============================
export class CompleteProfileController {
  static async updateCompleteProfile(req, res) {
    try {
      const freelancer_id = req.user.id;
      console.log("[CompleteProfile] JWT user:", req.user);
      console.log("[CompleteProfile] Extracted freelancer_id:", freelancer_id);
      
      const { personal_info, portfolio, skills, certifications, languages } = req.body;
      
      if (!freelancer_id) {
        return res.status(400).json({ error: "User ID not found in token" });
      }
      
      const results = {
        personal_info: null,
        portfolio: [],
        skills: [],
        certifications: [],
        languages: []
      };

      // 1. Update Personal Info (freelancer_profiles table)
      if (personal_info) {
        try {
          const profileData = { ...personal_info, freelancer_id };
          console.log("[CompleteProfile] Profile data:", profileData);
          const existingProfile = await ProfileService.getProfile(freelancer_id);
          
          if (existingProfile) {
            results.personal_info = await ProfileService.updateProfile(freelancer_id, profileData);
          } else {
            results.personal_info = await ProfileService.createProfile(profileData);
          }
        } catch (error) {
          console.error("[CompleteProfile] Personal info error:", error);
          results.personal_info = { error: error.message };
        }
      }

      // 2. Add Portfolio Items (portfolios table)
      if (portfolio && Array.isArray(portfolio)) {
        for (const item of portfolio) {
          try {
            const portfolioData = { ...item, freelancer_id };
            const created = await PortfolioService.createPortfolioItem(portfolioData);
            results.portfolio.push(created);
          } catch (error) {
            console.error("[CompleteProfile] Portfolio error:", error);
            results.portfolio.push({ error: error.message, item });
          }
        }
      }

      // 3. Add Skills (freelancer_skills table)
      if (skills && Array.isArray(skills)) {
        for (const skill of skills) {
          try {
            const skillData = { ...skill, freelancer_id };
            const created = await SkillService.addSkill(skillData);
            results.skills.push(created);
          } catch (error) {
            console.error("[CompleteProfile] Skill error:", error);
            results.skills.push({ error: error.message, skill });
          }
        }
      }

      // 4. Add Certifications (certifications table)
      if (certifications && Array.isArray(certifications)) {
        for (const cert of certifications) {
          try {
            const certData = { ...cert, freelancer_id };
            const created = await CertificationService.addCertification(certData);
            results.certifications.push(created);
          } catch (error) {
            console.error("[CompleteProfile] Certification error:", error);
            results.certifications.push({ error: error.message, cert });
          }
        }
      }

      // 5. Add Languages (freelancer_languages table - uses user_id)
      if (languages && Array.isArray(languages)) {
        for (const lang of languages) {
          try {
            const langData = { ...lang, user_id: freelancer_id };
            console.log("[CompleteProfile] Language data:", langData);
            const created = await LanguageService.addLanguage(langData);
            results.languages.push(created);
          } catch (error) {
            console.error("[CompleteProfile] Language error:", error);
            results.languages.push({ error: error.message, lang });
          }
        }
      }

      return res.status(200).json({
        message: "Profile updated successfully",
        data: results
      });
    } catch (error) {
      console.error("[CompleteProfileController.updateCompleteProfile]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getCompleteProfile(req, res) {
    try {
      const freelancer_id = req.user.id;

      const profile = {
        personal_info: null,
        portfolio: [],
        skills: [],
        certifications: [],
        languages: []
      };

      // Fetch all data in parallel
      const [personalInfo, portfolios, skills, certifications, languages] = await Promise.all([
        ProfileService.getProfile(freelancer_id).catch(() => null),
        PortfolioService.getPortfolio(freelancer_id).catch(() => []),
        SkillService.getSkills(freelancer_id).catch(() => []),
        CertificationService.getCertifications(freelancer_id).catch(() => []),
        LanguageService.getLanguages(freelancer_id).catch(() => [])
      ]);

      profile.personal_info = personalInfo;
      profile.portfolio = portfolios;
      profile.skills = skills;
      profile.certifications = certifications;
      profile.languages = languages;

      return res.status(200).json(profile);
    } catch (error) {
      console.error("[CompleteProfileController.getCompleteProfile]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// PROJECT REACTION CONTROLLER
// ============================
export class ProjectReactionController {
  // Toggle reaction (like/dislike) on a project
  static async toggleReaction(req, res) {
    try {
      const { project_id, reaction_type } = req.body;
      const freelancer_id = req.user.user_id;

      if (!['like', 'dislike'].includes(reaction_type)) {
        return res.status(400).json({ error: "Invalid reaction type. Must be 'like' or 'dislike'" });
      }

      const result = await ProjectReactionService.toggleReaction(
        freelancer_id,
        project_id,
        reaction_type
      );

      return res.status(200).json(result);
    } catch (error) {
      console.error("[ProjectReactionController.toggleReaction]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // Remove reaction from a project
  static async removeReaction(req, res) {
    try {
      const { project_id } = req.params;
      const freelancer_id = req.user.user_id;

      await ProjectReactionService.removeReaction(freelancer_id, project_id);

      return res.status(200).json({ message: "Reaction removed successfully" });
    } catch (error) {
      console.error("[ProjectReactionController.removeReaction]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // Get reaction counts for a project
  static async getReactionCounts(req, res) {
    try {
      const { project_id } = req.params;

      const counts = await ProjectReactionService.getReactionCounts(project_id);

      return res.status(200).json(counts);
    } catch (error) {
      console.error("[ProjectReactionController.getReactionCounts]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // Get users who reacted to a project (for clients)
  static async getProjectReactions(req, res) {
    try {
      const { project_id } = req.params;
      const { reaction_type } = req.query; // Optional: 'like' or 'dislike'

      const reactions = await ProjectReactionService.getProjectReactions(
        project_id,
        reaction_type
      );

      return res.status(200).json(reactions);
    } catch (error) {
      console.error("[ProjectReactionController.getProjectReactions]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // Get user's reaction for a project
  static async getUserReaction(req, res) {
    try {
      const { project_id } = req.params;
      const user_id = req.user.user_id;

      const reaction = await ProjectReactionService.getUserReaction(user_id, project_id);

      return res.status(200).json(reaction);
    } catch (error) {
      console.error("[ProjectReactionController.getUserReaction]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}

// ============================
// CONTEST CONTROLLER
// ============================
export class ContestController {
  static async browseContests(req, res) {
    try {
      const { category, search, limit = 30, offset = 0 } = req.query;
      const contests = await ContestService.browseContests({
        category,
        search,
        limit: parseInt(limit),
        offset: parseInt(offset),
      });
      return res.status(200).json(contests);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getContestById(req, res) {
    try {
      const { id } = req.params;
      const contest = await ContestService.getContestById(id, req.user.id);
      return res.status(200).json(contest);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async submitEntry(req, res) {
    try {
      const { id } = req.params;
      const entry = await ContestService.submitEntry(req.user.id, id, req.body || {});
      return res.status(201).json(entry);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getMyEntries(req, res) {
    try {
      const entries = await ContestService.getMyEntries(req.user.id);
      return res.status(200).json(entries);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}

