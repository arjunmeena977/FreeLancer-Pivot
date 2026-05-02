import { SubscriptionPlanRepo } from "../repositories/subscription-plans.repo.js";

export class AdminSubscriptionController {
  static async getAllPlans(req, res) {
    try {
      const plans = await SubscriptionPlanRepo.findAll(true);
      return res.status(200).json({ success: true, data: plans });
    } catch (error) {
      console.error("[AdminSubscriptionController.getAllPlans]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async getPlanById(req, res) {
    try {
      const plan = await SubscriptionPlanRepo.findById(req.params.id);
      if (!plan) {
        return res.status(404).json({ success: false, error: "Plan not found" });
      }
      return res.status(200).json({ success: true, data: plan });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async createPlan(req, res) {
    try {
      const { plan_type, plan_name, monthly_bids, price_usd, benefits } = req.body;

      if (!plan_type || !plan_name || monthly_bids == null || price_usd == null || !benefits) {
        return res.status(400).json({ success: false, error: "All fields are required: plan_type, plan_name, monthly_bids, price_usd, benefits" });
      }

      const plan = await SubscriptionPlanRepo.create({
        plan_type: String(plan_type).toLowerCase().trim(),
        plan_name: String(plan_name).trim(),
        monthly_bids: parseInt(monthly_bids, 10),
        price_usd: parseFloat(price_usd),
        benefits: String(benefits).trim(),
      });
      return res.status(201).json({ success: true, data: plan });
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ success: false, error: "A plan with this type already exists" });
      }
      console.error("[AdminSubscriptionController.createPlan]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updatePlan(req, res) {
    try {
      const plan = await SubscriptionPlanRepo.findById(req.params.id);
      if (!plan) {
        return res.status(404).json({ success: false, error: "Plan not found" });
      }

      const updated = await SubscriptionPlanRepo.update(req.params.id, req.body);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("[AdminSubscriptionController.updatePlan]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async deletePlan(req, res) {
    try {
      const plan = await SubscriptionPlanRepo.findById(req.params.id);
      if (!plan) {
        return res.status(404).json({ success: false, error: "Plan not found" });
      }

      if (plan.plan_type === 'free') {
        return res.status(400).json({ success: false, error: "Cannot delete the Free plan" });
      }

      await SubscriptionPlanRepo.delete(req.params.id);
      return res.status(200).json({ success: true, message: "Plan deleted successfully" });
    } catch (error) {
      console.error("[AdminSubscriptionController.deletePlan]:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async togglePlanStatus(req, res) {
    try {
      const plan = await SubscriptionPlanRepo.findById(req.params.id);
      if (!plan) {
        return res.status(404).json({ success: false, error: "Plan not found" });
      }

      const updated = await SubscriptionPlanRepo.update(req.params.id, { is_active: !plan.is_active });
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}
