import { AdminFinanceService } from "../services/adminFinance.service.js";

export class AdminFinanceController {
  static async getWithdrawals(req, res) {
    try {
      const { status } = req.query;
      const withdrawals = await AdminFinanceService.getWithdrawals(status);
      return res.status(200).json({ withdrawals });
    } catch (error) {
      console.error("[AdminFinanceController.getWithdrawals]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async approveWithdrawal(req, res) {
    try {
      const { withdrawalId } = req.params;
      await AdminFinanceService.approveWithdrawal(withdrawalId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminFinanceController.approveWithdrawal]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async rejectWithdrawal(req, res) {
    try {
      const { withdrawalId } = req.params;
      await AdminFinanceService.rejectWithdrawal(withdrawalId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminFinanceController.rejectWithdrawal]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getTransactions(req, res) {
    try {
      const transactions = await AdminFinanceService.getTransactions();
      return res.status(200).json({ transactions });
    } catch (error) {
      console.error("[AdminFinanceController.getTransactions]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getPayments(req, res) {
    try {
      const payments = await AdminFinanceService.getPayments();
      return res.status(200).json({ payments });
    } catch (error) {
      console.error("[AdminFinanceController.getPayments]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async completePayment(req, res) {
    try {
      const { transactionId } = req.params;
      await AdminFinanceService.completePayment(transactionId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminFinanceController.completePayment]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async failPayment(req, res) {
    try {
      const { transactionId } = req.params;
      await AdminFinanceService.failPayment(transactionId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminFinanceController.failPayment]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getRefunds(req, res) {
    try {
      const refunds = await AdminFinanceService.getRefunds();
      return res.status(200).json({ refunds });
    } catch (error) {
      console.error("[AdminFinanceController.getRefunds]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async approveRefund(req, res) {
    try {
      const { transactionId } = req.params;
      await AdminFinanceService.approveRefund(transactionId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminFinanceController.approveRefund]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async rejectRefund(req, res) {
    try {
      const { transactionId } = req.params;
      await AdminFinanceService.rejectRefund(transactionId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminFinanceController.rejectRefund]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
