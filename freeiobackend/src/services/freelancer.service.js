import { ProjectRepo } from "../repositories/project.repo.js";
import { BidRepo } from "../repositories/bid.repo.js";
import { MilestoneRepo } from "../repositories/milestone.repo.js";
import { PortfolioRepo } from "../repositories/portfolio.repo.js";
import { SkillRepo } from "../repositories/skill.repo.js";
import { CertificationRepo } from "../repositories/certification.repo.js";
import { LanguageRepo } from "../repositories/language.repo.js";
import { WalletRepo } from "../repositories/wallet.repo.js";
import { TransactionRepo } from "../repositories/transaction.repo.js";
import { WithdrawalRepo } from "../repositories/withdrawal.repo.js";
import { SubscriptionRepo } from "../repositories/subscription.repo.js";
import { SubscriptionPlanRepo } from "../repositories/subscription-plans.repo.js";
import { AnalyticsRepo } from "../repositories/analytics.repo.js";
import { AssessmentRepo } from "../repositories/assessment.repo.js";
import { KYCRepo } from "../repositories/kyc.repo.js";
import { DisputeRepo } from "../repositories/dispute.repo.js";
import { NotificationSettingsRepo } from "../repositories/notificationSettings.repo.js";
import { MessageRepo } from "../repositories/message.repo.js";
import { FreelancerProfileRepo } from "../repositories/freelancerProfile.repo.js";
import { ProjectReactionRepo } from "../repositories/project-reaction.repo.js";
import { NotificationService } from "./notification.service.js";
import { buildAssessmentQuestions } from "../data/assessment-question-bank.js";

// ============================
// PROJECT SERVICE
// ============================
export class ProjectService {
  static async browseProjects(filters, limit, offset) {
    return await ProjectRepo.findOpenProjects(filters, limit, offset);
  }

  static async getProjectById(project_id) {
    return await ProjectRepo.findById(project_id);
  }

  static async getMatchedProjects(freelancer_id, limit = 10) {
    return await ProjectRepo.findMatchingProjects(freelancer_id, limit);
  }

  static async getActiveProjects(freelancer_id) {
    return await ProjectRepo.findActiveByFreelancer(freelancer_id);
  }

  static async getProjectMilestones(project_id) {
    return await MilestoneRepo.findByProject(project_id);
  }

  static async updateMilestone(milestone_id, updates) {
    return await MilestoneRepo.update(milestone_id, updates);
  }

  static async getProjectOffers(freelancer_id) {
    return await ProjectRepo.findOffersByFreelancer(freelancer_id);
  }

  static async acceptProjectOffer(project_id, freelancer_id) {
    const project = await ProjectRepo.findById(project_id);
    if (!project) {
      throw new Error("Project not found");
    }
    if (project.freelancer_id !== freelancer_id) {
      throw new Error("Unauthorized to accept this project offer");
    }
    if (project.status !== 'open') {
      throw new Error("Project offer is no longer open");
    }

    const updated = await ProjectRepo.update(project_id, {
      status: 'in_progress',
      hired_at: new Date()
    });

    try {
      const { NotificationService } = await import("./notification.service.js");
      await NotificationService.createNotification({
        user_id: project.client_id,
        type: 'project_started',
        title: 'Project Offer Accepted',
        message: `Freelancer accepted your direct project offer for "${project.title}".`,
        reference_id: project_id,
        reference_type: 'project'
      });
    } catch (notifErr) {
      console.error("[ProjectService.acceptProjectOffer] Notification failed:", notifErr.message);
    }

    return updated;
  }

  static async rejectProjectOffer(project_id, freelancer_id) {
    const project = await ProjectRepo.findById(project_id);
    if (!project) {
      throw new Error("Project not found");
    }
    if (project.freelancer_id !== freelancer_id) {
      throw new Error("Unauthorized to reject this project offer");
    }
    if (project.status !== 'open') {
      throw new Error("Project offer is no longer open");
    }

    const updated = await ProjectRepo.update(project_id, {
      status: 'cancelled'
    });

    try {
      const { NotificationService } = await import("./notification.service.js");
      await NotificationService.createNotification({
        user_id: project.client_id,
        type: 'project_cancelled',
        title: 'Project Offer Declined',
        message: `Freelancer declined your direct project offer for "${project.title}".`,
        reference_id: project_id,
        reference_type: 'project'
      });
    } catch (notifErr) {
      console.error("[ProjectService.rejectProjectOffer] Notification failed:", notifErr.message);
    }

    return updated;
  }
}

// ============================
// BID SERVICE
// ============================
export class BidService {
  static async createBid(bid_data) {
    // Check if already bid
    const existing = await BidRepo.findByProjectAndFreelancer(
      bid_data.project_id,
      bid_data.freelancer_id
    );
    
    if (existing) {
      throw new Error("You have already bid on this project");
    }

    // Check subscription credits (free plan default: 10 bids/month)
    const FREE_PLAN_MONTHLY_LIMIT = 10;
    const subscription = await SubscriptionRepo.findCurrentByFreelancer(bid_data.freelancer_id);
    if (subscription) {
      if (subscription.used_bid_credits >= subscription.bid_credits) {
        throw new Error(
          `You have used all ${subscription.bid_credits} bid credits for your ${subscription.plan_name} plan this month. Please upgrade your subscription.`
        );
      }
      await SubscriptionRepo.incrementUsedCredits(subscription.subscription_id);
    } else {
      // No subscription — apply Free plan limit (10 bids / calendar month)
      const monthlyBidCount = await BidRepo.countBidsThisMonth(bid_data.freelancer_id);
      if (monthlyBidCount >= FREE_PLAN_MONTHLY_LIMIT) {
        throw new Error(
          `Free plan allows ${FREE_PLAN_MONTHLY_LIMIT} bids per month. You have reached your limit. Please subscribe to a paid plan.`
        );
      }
    }

    // Create bid
    const bid = await BidRepo.create(bid_data);
    
    // Increment project bid count
    await ProjectRepo.incrementBidCount(bid_data.project_id);

    // Get project details and freelancer info for notification
    try {
      const project = await ProjectRepo.findById(bid_data.project_id);
      const freelancer = await FreelancerProfileRepo.findByFreelancerId(bid_data.freelancer_id);
      
      if (project && freelancer) {
        // Send notification to client
        await NotificationService.createBidNotification(
          project.client_id,
          project.title,
          freelancer.full_name || 'A freelancer',
          bid.bid_id
        );
      }
    } catch (notifError) {
      // Don't fail bid creation if notification fails
      console.error("Failed to create notification:", notifError);
    }

    return bid;
  }

  static async getBids(freelancer_id, status = null) {
    return await BidRepo.findByFreelancer(freelancer_id, status);
  }

  static async getBidById(bid_id) {
    return await BidRepo.findById(bid_id);
  }

  static async updateBid(bid_id, updates) {
    return await BidRepo.update(bid_id, updates);
  }

  static async deleteBid(bid_id) {
    return await BidRepo.delete(bid_id);
  }

  static async getBidStats(freelancer_id) {
    return await BidRepo.getFreelancerBidStats(freelancer_id);
  }

  static async getProjectBids(project_id) {
    const { rankBids } = await import("./bidRanking.service.js");
    const bids = await BidRepo.findByProject(project_id);
    if (bids.length === 0) return bids;
    // Build context from the first bid row (all share the same project)
    const ctx = {
      budget_min: bids[0].budget_min,
      budget_max: bids[0].budget_max,
      fixed_budget: bids[0].fixed_budget,
      budget_type: bids[0].budget_type,
      skills_required: bids[0].skills_required || [],
    };
    return rankBids(bids, ctx);
  }
}

// ============================
// PORTFOLIO SERVICE
// ============================
export class PortfolioService {
  static async getPortfolio(freelancer_id) {
    return await PortfolioRepo.findByFreelancer(freelancer_id);
  }

  static async createPortfolioItem(data) {
    return await PortfolioRepo.create(data);
  }

  static async updatePortfolioItem(portfolio_id, updates) {
    return await PortfolioRepo.update(portfolio_id, updates);
  }

  static async deletePortfolioItem(portfolio_id) {
    return await PortfolioRepo.delete(portfolio_id);
  }
}

// ============================
// SKILL SERVICE
// ============================
export class SkillService {
  static async getSkills(freelancer_id) {
    return await SkillRepo.findByFreelancer(freelancer_id);
  }

  static async addSkill(data) {
    return await SkillRepo.create(data);
  }

  static async updateSkill(skill_id, updates) {
    return await SkillRepo.update(skill_id, updates);
  }

  static async deleteSkill(skill_id) {
    return await SkillRepo.delete(skill_id);
  }
}

// ============================
// CERTIFICATION SERVICE
// ============================
export class CertificationService {
  static async getCertifications(freelancer_id) {
    return await CertificationRepo.findByFreelancer(freelancer_id);
  }

  static async addCertification(data) {
    return await CertificationRepo.create(data);
  }

  static async updateCertification(cert_id, updates) {
    return await CertificationRepo.update(cert_id, updates);
  }

  static async deleteCertification(cert_id) {
    return await CertificationRepo.delete(cert_id);
  }
}

// ============================
// LANGUAGE SERVICE
// ============================
export class LanguageService {
  static async getLanguages(freelancer_id) {
    return await LanguageRepo.findByFreelancer(freelancer_id);
  }

  static async addLanguage(data) {
    return await LanguageRepo.create(data);
  }

  static async updateLanguage(lang_id, updates) {
    return await LanguageRepo.update(lang_id, updates);
  }

  static async deleteLanguage(lang_id) {
    return await LanguageRepo.delete(lang_id);
  }
}

// ============================
// WALLET SERVICE
// ============================
export class WalletService {
  static async getWallet(freelancer_id) {
    return await WalletRepo.getOrCreate(freelancer_id);
  }

  static async getTransactions(freelancer_id, limit = 50, offset = 0) {
    const wallet = await WalletRepo.getOrCreate(freelancer_id);
    return await TransactionRepo.findByWallet(wallet.wallet_id, limit, offset);
  }

  static async getPendingTransactions(freelancer_id) {
    const wallet = await WalletRepo.getOrCreate(freelancer_id);
    return await TransactionRepo.findPendingByWallet(wallet.wallet_id);
  }

  static async getHeldTransactions(freelancer_id) {
    const wallet = await WalletRepo.getOrCreate(freelancer_id);
    return await TransactionRepo.findHeldByWallet(wallet.wallet_id);
  }
}

// ============================
// WITHDRAWAL SERVICE
// ============================
export class WithdrawalService {
  static async requestWithdrawal(freelancer_id, withdrawal_data) {
    // Check available balance
    const wallet = await WalletRepo.findByFreelancer(freelancer_id);
    
    if (!wallet || parseFloat(wallet.available_balance) < parseFloat(withdrawal_data.amount)) {
      throw new Error("Insufficient available balance");
    }

    // Create withdrawal request
    const withdrawal = await WithdrawalRepo.create({
      freelancer_id,
      ...withdrawal_data
    });

    // Deduct from available balance and add to pending
    await WalletRepo.updateBalance(freelancer_id, {
      available_balance: parseFloat(wallet.available_balance) - parseFloat(withdrawal_data.amount)
    });

    return withdrawal;
  }

  static async getWithdrawals(freelancer_id, limit, offset) {
    return await WithdrawalRepo.findByFreelancer(freelancer_id, limit, offset);
  }

  static async getWithdrawalById(withdrawal_id) {
    return await WithdrawalRepo.findById(withdrawal_id);
  }
}

// ============================
// SUBSCRIPTION SERVICE
// ============================

// Feature matrix keyed by plan_type
const PLAN_FEATURES = {
  free:      { basic_profile: true, priority_listing: false, featured_bids: false, quick_support: false, highlight_in_search: false, top_ranking: false, exclusive_badge: false },
  starter:   { basic_profile: true, priority_listing: true,  featured_bids: false, quick_support: false, highlight_in_search: false, top_ranking: false, exclusive_badge: false },
  pro:       { basic_profile: true, priority_listing: true,  featured_bids: true,  quick_support: true,  highlight_in_search: false, top_ranking: false, exclusive_badge: false },
  elite:     { basic_profile: true, priority_listing: true,  featured_bids: true,  quick_support: true,  highlight_in_search: true,  top_ranking: false, exclusive_badge: false },
  unlimited: { basic_profile: true, priority_listing: true,  featured_bids: true,  quick_support: true,  highlight_in_search: true,  top_ranking: true,  exclusive_badge: true  },
};

export class SubscriptionService {
  static async getCurrentSubscription(freelancer_id) {
    return await SubscriptionRepo.findCurrentByFreelancer(freelancer_id);
  }

  static async getAllPlans() {
    const dbPlans = await SubscriptionPlanRepo.findAll();
    return dbPlans.map(p => ({
      plan_name: p.plan_name,
      plan_type: p.plan_type,
      price: Number(p.price_usd),
      billing_cycle: 'monthly',
      bid_credits: p.monthly_bids,
      benefits: p.benefits,
      features: PLAN_FEATURES[p.plan_type] || PLAN_FEATURES.free,
    }));
  }

  static async upgradeSubscription(freelancer_id, plan_data) {
    const { plan_type } = plan_data;
    const allPlans = await SubscriptionService.getAllPlans();
    const plan = allPlans.find(p => p.plan_type === plan_type);
    if (!plan) {
      throw new Error(`Unknown plan type: ${plan_type}`);
    }

    // Cancel any existing active subscription first
    const current = await SubscriptionRepo.findCurrentByFreelancer(freelancer_id);
    if (current) {
      await SubscriptionRepo.update(current.subscription_id, { status: 'cancelled' });
    }

    const now = new Date();
    const endDate = new Date();
    const billing_cycle = plan_data.billing_cycle || 'monthly';
    if (billing_cycle === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else if (billing_cycle === 'quarterly') {
      endDate.setMonth(endDate.getMonth() + 3);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    return await SubscriptionRepo.create({
      freelancer_id,
      plan_name: plan.plan_name,
      plan_type: plan.plan_type,
      price: plan.price,
      billing_cycle,
      bid_credits: plan.bid_credits,
      features: plan.features,
      start_date: now,
      end_date: endDate,
      status: 'active'
    });
  }

  // Auto-provision Free plan for new freelancers
  static async provisionFreePlan(freelancer_id) {
    const current = await SubscriptionRepo.findCurrentByFreelancer(freelancer_id);
    if (current) return current;

    const allPlans = await SubscriptionService.getAllPlans();
    const freePlan = allPlans.find(p => p.plan_type === 'free');
    if (!freePlan) return null;

    const now = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 100); // Free plan never expires

    return await SubscriptionRepo.create({
      freelancer_id,
      plan_name: freePlan.plan_name,
      plan_type: freePlan.plan_type,
      price: 0,
      billing_cycle: 'monthly',
      bid_credits: freePlan.bid_credits,
      features: freePlan.features,
      start_date: now,
      end_date: endDate,
      auto_renew: true,
      status: 'active'
    });
  }

  static async cancelSubscription(freelancer_id) {
    const current = await SubscriptionRepo.findCurrentByFreelancer(freelancer_id);
    if (!current) {
      throw new Error('No active subscription found');
    }
    return await SubscriptionRepo.update(current.subscription_id, { status: 'cancelled' });
  }

  static async updateAutoRenew(subscription_id, auto_renew) {
    return await SubscriptionRepo.update(subscription_id, { auto_renew });
  }
}

// ============================
// ANALYTICS SERVICE
// ============================
export class AnalyticsService {
  static async getOverview(freelancer_id) {
    return await AnalyticsRepo.getFreelancerOverview(freelancer_id);
  }

  static async getBidAnalytics(freelancer_id, days) {
    return await AnalyticsRepo.getBidAnalytics(freelancer_id, days);
  }

  static async getEarningsAnalytics(freelancer_id, period) {
    return await AnalyticsRepo.getEarningsAnalytics(freelancer_id, period);
  }

  static async getRatingAnalytics(freelancer_id) {
    return await AnalyticsRepo.getRatingTrends(freelancer_id);
  }

  static async getCategoryRevenue(freelancer_id) {
    return await AnalyticsRepo.getCategoryRevenue(freelancer_id);
  }

  static async getSubscriptionUsage(freelancer_id) {
    return await AnalyticsRepo.getSubscriptionUsage(freelancer_id);
  }
}

// ============================
// ASSESSMENT SERVICE
// ============================
export class AssessmentService {
  static #buildCertificateUrl(attemptId) {
    const baseUrl = String(process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
    return `${baseUrl}/freelancer/skill-assessment?certificate=${attemptId}`;
  }

  static #isUuid(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      String(value || "")
    );
  }

  static async getAvailableAssessments() {
    const assessments = await AssessmentRepo.findAllAssessments();
    return assessments.map((assessment) => ({
      ...assessment,
      total_questions: Math.max(20, Number(assessment.total_questions) || 0),
    }));
  }

  static async getCompletedAssessments(freelancer_id) {
    return await AssessmentRepo.findCompletedByFreelancer(freelancer_id);
  }

  static async startAssessment(assessment_id, freelancer_id) {
    if (!freelancer_id) {
      throw new Error("Unauthorized: missing user context");
    }

    if (!this.#isUuid(assessment_id)) {
      throw new Error("Invalid assessment id");
    }

    const assessment = await AssessmentRepo.findAssessmentById(assessment_id);
    if (!assessment) {
      throw new Error("Assessment not found");
    }

    const questionCount = Math.max(20, Number(assessment.total_questions) || 0);
    const generatedQuestions = buildAssessmentQuestions({
      skillName: assessment.skill_name,
      requestedCount: questionCount,
      assessmentId: assessment.assessment_id,
    });

    const answerKey = generatedQuestions.reduce((accumulator, question) => {
      accumulator[question.question_id] = question.correct_option;
      return accumulator;
    }, {});

    const publicQuestions = generatedQuestions.map((question) => ({
      question_id: question.question_id,
      question_text: question.question_text,
      options: question.options,
    }));

    const attempt = await AssessmentRepo.createAttempt({
      assessment_id,
      freelancer_id,
      status: "in_progress",
      answers: {
        question_set: publicQuestions,
        answer_key: answerKey,
        submitted_answers: {},
      },
    });

    return {
      attempt_id: attempt.attempt_id,
      assessment_id: attempt.assessment_id,
      freelancer_id: attempt.freelancer_id,
      status: attempt.status,
      started_at: attempt.started_at,
      total_questions: publicQuestions.length,
      passing_score: Number(assessment.passing_score) || 70,
      skill_name: assessment.skill_name,
      questions: publicQuestions,
    };
  }

  static async submitAssessment(attempt_id, answers, freelancer_id) {
    if (!this.#isUuid(attempt_id)) {
      throw new Error("Invalid attempt id");
    }

    if (!freelancer_id) {
      throw new Error("Unauthorized: missing user context");
    }

    const attempt = await AssessmentRepo.findAttemptById(attempt_id);
    if (!attempt) {
      throw new Error("Assessment attempt not found");
    }

    if (attempt.freelancer_id !== freelancer_id) {
      throw new Error("Unauthorized: assessment attempt access denied");
    }

    if (attempt.status !== "in_progress") {
      throw new Error("Assessment attempt is already completed");
    }

    const assessment = await AssessmentRepo.findAssessmentById(attempt.assessment_id);
    if (!assessment || !assessment.passing_score) {
      throw new Error("Assessment configuration is invalid");
    }

    const storedAnswers = attempt.answers && typeof attempt.answers === "object" ? attempt.answers : {};
    const answerKey =
      storedAnswers.answer_key && typeof storedAnswers.answer_key === "object"
        ? storedAnswers.answer_key
        : {};
    const totalQuestions = Object.keys(answerKey).length;

    if (totalQuestions < 20) {
      throw new Error("Assessment question set is invalid. Please restart the assessment.");
    }

    const submittedAnswers = answers && typeof answers === "object" ? answers : {};
    let score = 0;
    for (const [questionId, correctOption] of Object.entries(answerKey)) {
      const submittedOption = String(submittedAnswers[questionId] || "").toUpperCase().trim();
      if (submittedOption && submittedOption === String(correctOption).toUpperCase()) {
        score += 1;
      }
    }

    const percentage = Number(((score / totalQuestions) * 100).toFixed(2));
    const status = percentage >= Number(assessment.passing_score) ? "passed" : "failed";

    let certificate_url = null;
    if (status === "passed") {
      certificate_url = this.#buildCertificateUrl(attempt_id);
      await CertificationRepo.create({
        freelancer_id: attempt.freelancer_id,
        title: `${assessment.skill_name} Skill Assessment Certificate`,
        issuing_organization: "Freeio Skill Assessment Center",
        issue_date: new Date(),
        expiry_date: null,
        credential_id: `SA-${String(attempt_id).slice(0, 8).toUpperCase()}`,
        credential_url: certificate_url,
        certificate_file: certificate_url,
      });
    }

    return await AssessmentRepo.updateAttempt(attempt_id, {
      answers: {
        ...storedAnswers,
        submitted_answers: submittedAnswers,
      },
      score,
      percentage,
      status,
      certificate_url,
      completed_at: new Date(),
    });
  }

  static async getCertificate(attempt_id, freelancer_id) {
    if (!this.#isUuid(attempt_id)) {
      throw new Error("Invalid attempt id");
    }

    if (!freelancer_id) {
      throw new Error("Unauthorized: missing user context");
    }

    const attempt = await AssessmentRepo.findAttemptById(attempt_id);
    if (!attempt) {
      throw new Error("Assessment attempt not found");
    }

    if (attempt.freelancer_id !== freelancer_id) {
      throw new Error("Unauthorized: assessment attempt access denied");
    }

    return attempt;
  }
}

// ============================
// KYC SERVICE
// ============================
export class KYCService {
  static async getKYCStatus(freelancer_id) {
    return await KYCRepo.findByFreelancer(freelancer_id);
  }

  static async uploadDocuments(freelancer_id, documents) {
    const existing = await KYCRepo.findByFreelancer(freelancer_id);
    
    if (existing) {
      return await KYCRepo.updateByFreelancer(freelancer_id, {
        ...documents,
        status: 'under_review',
        submitted_at: new Date()
      });
    }
    
    return await KYCRepo.create({
      freelancer_id,
      ...documents,
      status: 'under_review'
    });
  }

  static async uploadVideo(freelancer_id, video_url) {
    return await KYCRepo.updateByFreelancer(freelancer_id, { video_url });
  }
}

// ============================
// DISPUTE SERVICE
// ============================
export class DisputeService {
  static async getDisputes(user_id) {
    return await DisputeRepo.findByUser(user_id);
  }

  static async getDisputeById(dispute_id, user_id = null) {
    const dispute = await DisputeRepo.findById(dispute_id);
    if (!dispute) return null;

    if (user_id && dispute.freelancer_id !== user_id && dispute.client_id !== user_id) {
      throw new Error("Access denied");
    }

    const [evidence, decisions] = await Promise.all([
      DisputeRepo.getEvidenceRecords(dispute_id),
      DisputeRepo.getDecisionLogs(dispute_id),
    ]);

    return {
      ...dispute,
      evidence_records: evidence,
      decision_logs: decisions,
    };
  }

  static async createDispute(dispute_data, user_id) {
    const projectId = dispute_data?.project_id;
    const reason = String(dispute_data?.reason || "").trim();
    const description = String(dispute_data?.description || "").trim();

    if (!projectId) throw new Error("project_id is required");
    if (!reason) throw new Error("reason is required");
    if (!description) throw new Error("description is required");

    const project = await ProjectRepo.findById(projectId);
    if (!project) throw new Error("Project not found");

    const isClient = project.client_id === user_id;
    const isFreelancer = project.freelancer_id === user_id;

    if (!isClient && !isFreelancer) {
      throw new Error("Only project participants can raise a dispute");
    }

    const created = await DisputeRepo.create({
      project_id: project.project_id,
      freelancer_id: project.freelancer_id,
      client_id: project.client_id,
      reason,
      description,
      amount_disputed: dispute_data?.amount_disputed || null,
      evidence_files: Array.isArray(dispute_data?.evidence_files) ? dispute_data.evidence_files : [],
      status: "open",
    });

    await ProjectRepo.update(project.project_id, { status: "disputed" });
    return created;
  }

  static async addEvidence(dispute_id, evidence_file, user_id) {
    const dispute = await DisputeRepo.findById(dispute_id);
    if (!dispute) throw new Error("Dispute not found");

    if (dispute.freelancer_id !== user_id && dispute.client_id !== user_id) {
      throw new Error("Access denied");
    }

    return await DisputeRepo.addEvidence(dispute_id, evidence_file);
  }

  static async addEvidenceFiles(dispute_id, files, user_id) {
    const dispute = await DisputeRepo.findById(dispute_id);
    if (!dispute) throw new Error("Dispute not found");

    if (dispute.freelancer_id !== user_id && dispute.client_id !== user_id) {
      throw new Error("Access denied");
    }

    const uploaded = [];
    for (const file of files || []) {
      const normalizedPath = String(file.path || "").replace(/\\/g, "/");
      const publicPath = normalizedPath.startsWith("/") ? normalizedPath : `/${normalizedPath}`;

      await DisputeRepo.addEvidence(dispute_id, publicPath);
      const record = await DisputeRepo.addEvidenceRecord({
        dispute_id,
        uploader_user_id: user_id,
        file_path: publicPath,
        original_name: file.originalname,
        mime_type: file.mimetype,
        file_size: file.size,
      });
      uploaded.push(record);
    }

    return uploaded;
  }

  static async updateDispute(dispute_id, updates) {
    return await DisputeRepo.update(dispute_id, updates);
  }
}

// ============================
// SETTINGS SERVICE
// ============================
export class SettingsService {
  static async getNotificationSettings(freelancer_id) {
    return await NotificationSettingsRepo.getOrCreate(freelancer_id);
  }

  static async updateNotificationSettings(freelancer_id, updates) {
    return await NotificationSettingsRepo.update(freelancer_id, updates);
  }
}

// ============================
// MESSAGE SERVICE
// ============================
export class MessageService {
  static async getConversations(user_id) {
    return await MessageRepo.findConversationsByUser(user_id);
  }

  static async getMessages(conversation_id, limit, offset) {
    return await MessageRepo.findMessagesByConversation(conversation_id, limit, offset);
  }

  static async sendMessage(message_data) {
    return await MessageRepo.createMessage(message_data);
  }

  static async markAsRead(conversation_id, user_id) {
    return await MessageRepo.markAsRead(conversation_id, user_id);
  }

  static async createConversation(conversation_data) {
    return await MessageRepo.createConversation(conversation_data);
  }
}

// ============================
// PROFILE SERVICE
// ============================
export class ProfileService {
  static async getProfile(freelancer_id) {
    return await FreelancerProfileRepo.findByFreelancer(freelancer_id);
  }

  static async createProfile(profileData) {
    const existing = await FreelancerProfileRepo.findByFreelancer(profileData.freelancer_id);
    if (existing && existing.profile_id) {
      return await FreelancerProfileRepo.update(profileData.freelancer_id, profileData);
    }
    return await FreelancerProfileRepo.create(profileData);
  }

  static async updateProfile(freelancer_id, updates) {
    return await FreelancerProfileRepo.update(freelancer_id, updates);
  }
}

// ============================
// PROJECT REACTION SERVICE
// ============================
export class ProjectReactionService {
  // Toggle reaction - if same reaction exists, remove it; if different, update it; if none, create it
  static async toggleReaction(user_id, project_id, reaction_type) {
    const existing = await ProjectReactionRepo.getUserReaction(user_id, project_id);

    if (existing) {
      // If clicking the same reaction, remove it
      if (existing.reaction_type === reaction_type) {
        await ProjectReactionRepo.removeReaction(user_id, project_id);
        const counts = await ProjectReactionRepo.getReactionCounts(project_id);
        return {
          action: 'removed',
          reaction: null,
          counts
        };
      } else {
        // If clicking different reaction, update it
        const updated = await ProjectReactionRepo.upsertReaction(user_id, project_id, reaction_type);
        const counts = await ProjectReactionRepo.getReactionCounts(project_id);
        return {
          action: 'updated',
          reaction: updated,
          counts
        };
      }
    } else {
      // No existing reaction, create new one
      const newReaction = await ProjectReactionRepo.upsertReaction(user_id, project_id, reaction_type);
      const counts = await ProjectReactionRepo.getReactionCounts(project_id);
      return {
        action: 'created',
        reaction: newReaction,
        counts
      };
    }
  }

  static async removeReaction(user_id, project_id) {
    return await ProjectReactionRepo.removeReaction(user_id, project_id);
  }

  static async getUserReaction(user_id, project_id) {
    return await ProjectReactionRepo.getUserReaction(user_id, project_id);
  }

  static async getReactionCounts(project_id) {
    return await ProjectReactionRepo.getReactionCounts(project_id);
  }

  static async getProjectReactions(project_id, reaction_type = null) {
    return await ProjectReactionRepo.getProjectReactions(project_id, reaction_type);
  }

  static async getReactionCountsForProjects(project_ids) {
    return await ProjectReactionRepo.getReactionCountsForProjects(project_ids);
  }

  static async getUserReactionsForProjects(user_id, project_ids) {
    return await ProjectReactionRepo.getUserReactionsForProjects(user_id, project_ids);
  }
}
