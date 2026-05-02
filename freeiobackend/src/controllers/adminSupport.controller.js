import { AdminSupportService } from "../services/adminSupport.service.js";

function getUserId(req) {
  return req.user?.id || req.user?.user_id || null;
}

export class AdminSupportController {
  static async getDisputes(req, res) {
    try {
      const disputes = await AdminSupportService.getDisputes();
      return res.status(200).json({ disputes });
    } catch (error) {
      console.error("[AdminSupportController.getDisputes]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async resolveDispute(req, res) {
    try {
      const { disputeId } = req.params;
      const { resolution, favorUserId } = req.body || {};
      const dispute = await AdminSupportService.resolveDispute(disputeId, resolution, favorUserId);
      return res.status(200).json({ dispute });
    } catch (error) {
      console.error("[AdminSupportController.resolveDispute]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getDisputeReview(req, res) {
    try {
      const { disputeId } = req.params;
      const review = await AdminSupportService.getDisputeReview(disputeId);
      return res.status(200).json({ review });
    } catch (error) {
      console.error("[AdminSupportController.getDisputeReview]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async finalizeDispute(req, res) {
    try {
      const { disputeId } = req.params;
      const adminUserId = getUserId(req);
      const { outcome, decisionNote, splitFreelancerAmount } = req.body || {};

      const result = await AdminSupportService.finalizeDispute({
        disputeId,
        adminUserId,
        outcome,
        decisionNote,
        splitFreelancerAmount,
      });

      return res.status(200).json(result);
    } catch (error) {
      console.error("[AdminSupportController.finalizeDispute]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getTickets(req, res) {
    try {
      const tickets = await AdminSupportService.getTickets();
      return res.status(200).json({ tickets });
    } catch (error) {
      console.error("[AdminSupportController.getTickets]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateTicket(req, res) {
    try {
      const { ticketId } = req.params;
      const ticket = await AdminSupportService.updateTicket(ticketId, req.body || {});
      return res.status(200).json({ ticket });
    } catch (error) {
      console.error("[AdminSupportController.updateTicket]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getUserReports(req, res) {
    try {
      const reports = await AdminSupportService.getUserReports();
      return res.status(200).json({ reports });
    } catch (error) {
      console.error("[AdminSupportController.getUserReports]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateUserReport(req, res) {
    try {
      const { reportId } = req.params;
      const report = await AdminSupportService.updateUserReport(reportId, req.body || {});
      return res.status(200).json({ report });
    } catch (error) {
      console.error("[AdminSupportController.updateUserReport]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getConversations(req, res) {
    try {
      const conversations = await AdminSupportService.getConversations();
      return res.status(200).json({ conversations });
    } catch (error) {
      console.error("[AdminSupportController.getConversations]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getConversationMessages(req, res) {
    try {
      const { ticketId } = req.params;
      const messages = await AdminSupportService.getConversationMessages(ticketId);
      return res.status(200).json({ messages });
    } catch (error) {
      console.error("[AdminSupportController.getConversationMessages]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async sendMessage(req, res) {
    try {
      const { ticketId } = req.params;
      const userId = getUserId(req);
      const message = await AdminSupportService.sendMessage(ticketId, userId, req.body?.message);
      return res.status(201).json({ message });
    } catch (error) {
      console.error("[AdminSupportController.sendMessage]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
