import { MilestoneService } from "../services/milestone.service.js";

export class MilestoneController {
  static async createMilestone(req, res) {
    try {
      const userId = req.user?.id;
      const {
        projectId,
        title,
        description,
        amount,
        dueDate,
        deliverables,
        order,
      } = req.body;

      const result = await MilestoneService.createMilestone(
        {
          projectId,
          title,
          description,
          amount,
          dueDate,
          deliverables,
          order,
        },
        { userId, userType: req.user?.user_type }
      );

      return res.status(201).json({ milestone: result });
    } catch (error) {
      console.error("[MilestoneController.createMilestone]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getMilestonesByProject(req, res) {
    try {
      const userId = req.user?.id;
      const { projectId } = req.params;

      const milestones = await MilestoneService.getMilestonesByProject(projectId, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json({ milestones });
    } catch (error) {
      console.error("[MilestoneController.getMilestonesByProject]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateMilestone(req, res) {
    try {
      const userId = req.user?.id;
      const { milestoneId } = req.params;
      const updates = req.body || {};

      const milestone = await MilestoneService.updateMilestone(milestoneId, updates, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json({ milestone });
    } catch (error) {
      console.error("[MilestoneController.updateMilestone]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async deleteMilestone(req, res) {
    try {
      const userId = req.user?.id;
      const { milestoneId } = req.params;

      await MilestoneService.deleteMilestone(milestoneId, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[MilestoneController.deleteMilestone]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async completeMilestone(req, res) {
    try {
      const userId = req.user?.id;
      const { milestoneId } = req.params;
      const { completionNotes, deliverables } = req.body || {};

      const milestone = await MilestoneService.completeMilestone(
        milestoneId,
        { completionNotes, deliverables },
        { userId, userType: req.user?.user_type }
      );

      return res.status(200).json({ milestone });
    } catch (error) {
      console.error("[MilestoneController.completeMilestone]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async approveMilestone(req, res) {
    try {
      const userId = req.user?.id;
      const { milestoneId } = req.params;
      const { approvalNotes } = req.body || {};

      const milestone = await MilestoneService.approveMilestone(
        milestoneId,
        { approvalNotes },
        { userId, userType: req.user?.user_type }
      );

      return res.status(200).json({ milestone });
    } catch (error) {
      console.error("[MilestoneController.approveMilestone]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async rejectMilestone(req, res) {
    try {
      const userId = req.user?.id;
      const { milestoneId } = req.params;
      const { rejectionReason, feedback } = req.body || {};

      const milestone = await MilestoneService.rejectMilestone(
        milestoneId,
        { rejectionReason, feedback },
        { userId, userType: req.user?.user_type }
      );

      return res.status(200).json({ milestone });
    } catch (error) {
      console.error("[MilestoneController.rejectMilestone]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async releaseMilestonePayment(req, res) {
    try {
      const userId = req.user?.id;
      const { milestoneId } = req.params;

      const transaction = await MilestoneService.releaseMilestonePayment(milestoneId, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json({ transaction });
    } catch (error) {
      console.error("[MilestoneController.releaseMilestonePayment]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async releaseFinalPayment(req, res) {
    try {
      const userId = req.user?.id;
      const { projectId } = req.params;

      const result = await MilestoneService.releaseFinalPayment(projectId, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json(result);
    } catch (error) {
      console.error("[MilestoneController.releaseFinalPayment]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getPaymentHistory(req, res) {
    try {
      const userId = req.user?.id;
      const { projectId } = req.params;

      const payments = await MilestoneService.getPaymentHistory(projectId, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json({ payments });
    } catch (error) {
      console.error("[MilestoneController.getPaymentHistory]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getProjectProgress(req, res) {
    try {
      const userId = req.user?.id;
      const { projectId } = req.params;

      const progress = await MilestoneService.getProjectProgress(projectId, {
        userId,
        userType: req.user?.user_type,
      });

      return res.status(200).json(progress);
    } catch (error) {
      console.error("[MilestoneController.getProjectProgress]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
