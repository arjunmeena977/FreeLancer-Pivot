import { EscrowService } from "../services/escrow.service.js";

export class EscrowController {
  static async fundEscrow(req, res) {
    try {
      const clientId = req.user?.id;
      if (!clientId) return res.status(401).json({ error: "Unauthorized" });

      const { projectId, amount, notes } = req.body;
      const result = await EscrowService.fundEscrow(projectId, clientId, amount, notes);
      return res.status(201).json(result);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getProjectEscrow(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { projectId } = req.params;
      const result = await EscrowService.getProjectEscrow(projectId, userId);
      return res.status(200).json(result);
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getUserInvoices(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const role = req.user?.user_type === "client" ? "client" : "freelancer";
      const invoices = await EscrowService.getUserInvoices(userId, role);
      return res.status(200).json({ invoices });
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getInvoiceById(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { invoiceId } = req.params;
      const invoice = await EscrowService.getInvoiceById(invoiceId, userId);
      return res.status(200).json({ invoice });
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getProjectInvoices(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { projectId } = req.params;
      const invoices = await EscrowService.getProjectInvoices(projectId, userId);
      return res.status(200).json({ invoices });
    } catch (error) {
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
