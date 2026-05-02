import { EscrowRepo } from "../repositories/escrow.repo.js";
import { InvoiceRepo } from "../repositories/invoice.repo.js";
import { ProjectRepo } from "../repositories/project.repo.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export class EscrowService {
  /**
   * Client funds escrow for a project.
   * Validates the client owns the project and amount is positive.
   */
  static async fundEscrow(projectId, clientId, amount, notes) {
    if (!projectId) throw httpError(400, "projectId is required");
    if (!amount || Number(amount) <= 0) throw httpError(400, "amount must be greater than 0");

    const project = await ProjectRepo.findById(projectId);
    if (!project) throw httpError(404, "Project not found");

    if (project.client_id !== clientId) {
      throw httpError(403, "Only the project owner can fund escrow");
    }

    const deposit = await EscrowRepo.create({
      project_id: projectId,
      client_id: clientId,
      amount: Number(amount),
      notes: notes || null,
    });

    return {
      depositId: deposit.deposit_id,
      projectId: deposit.project_id,
      amount: Number(deposit.amount),
      status: deposit.status,
      fundedAt: deposit.funded_at || deposit.created_at,
    };
  }

  /**
   * Get escrow summary for a project.
   */
  static async getProjectEscrow(projectId, userId) {
    const project = await ProjectRepo.findById(projectId);
    if (!project) throw httpError(404, "Project not found");

    const isParticipant = project.client_id === userId || project.freelancer_id === userId;
    if (!isParticipant) throw httpError(403, "Access denied");

    const totalFunded = await EscrowRepo.getProjectEscrowTotal(projectId);
    const totalReleased = await EscrowRepo.getReleasedTotal(projectId);
    const deposits = await EscrowRepo.findByProject(projectId);

    return {
      projectId,
      totalFunded,
      totalReleased,
      remainingBalance: totalFunded - totalReleased,
      deposits: deposits.map((d) => ({
        depositId: d.deposit_id,
        amount: Number(d.amount),
        status: d.status,
        notes: d.notes,
        fundedAt: d.funded_at || d.created_at,
      })),
    };
  }

  /**
   * Get invoices for a user (client or freelancer).
   */
  static async getUserInvoices(userId, role) {
    const invoices = await InvoiceRepo.findByUser(userId, role);
    return invoices.map((inv) => ({
      invoiceId: inv.invoice_id,
      invoiceNumber: inv.invoice_number,
      projectTitle: inv.project_title,
      milestoneTitle: inv.milestone_title,
      payerName: inv.payer_name,
      payeeName: inv.payee_name,
      grossAmount: Number(inv.gross_amount),
      commissionRate: Number(inv.commission_rate),
      commissionAmount: Number(inv.commission_amount),
      netAmount: Number(inv.net_amount),
      currency: inv.currency,
      status: inv.status,
      issuedAt: inv.issued_at,
    }));
  }

  /**
   * Get a single invoice by ID.
   */
  static async getInvoiceById(invoiceId, userId) {
    const invoice = await InvoiceRepo.findById(invoiceId);
    if (!invoice) throw httpError(404, "Invoice not found");

    // Only payer or payee can view
    if (invoice.payer_id !== userId && invoice.payee_id !== userId) {
      throw httpError(403, "Access denied");
    }

    return {
      invoiceId: invoice.invoice_id,
      invoiceNumber: invoice.invoice_number,
      projectTitle: invoice.project_title,
      milestoneTitle: invoice.milestone_title,
      payerName: invoice.payer_name,
      payerEmail: invoice.payer_email,
      payeeName: invoice.payee_name,
      payeeEmail: invoice.payee_email,
      grossAmount: Number(invoice.gross_amount),
      commissionRate: Number(invoice.commission_rate),
      commissionAmount: Number(invoice.commission_amount),
      netAmount: Number(invoice.net_amount),
      currency: invoice.currency,
      description: invoice.description,
      status: invoice.status,
      issuedAt: invoice.issued_at,
    };
  }

  /**
   * Get invoices for a project.
   */
  static async getProjectInvoices(projectId, userId) {
    const project = await ProjectRepo.findById(projectId);
    if (!project) throw httpError(404, "Project not found");

    const isParticipant = project.client_id === userId || project.freelancer_id === userId;
    if (!isParticipant) throw httpError(403, "Access denied");

    const invoices = await InvoiceRepo.findByProject(projectId);
    return invoices.map((inv) => ({
      invoiceId: inv.invoice_id,
      invoiceNumber: inv.invoice_number,
      milestoneTitle: inv.milestone_title,
      payerName: inv.payer_name,
      payeeName: inv.payee_name,
      grossAmount: Number(inv.gross_amount),
      commissionRate: Number(inv.commission_rate),
      commissionAmount: Number(inv.commission_amount),
      netAmount: Number(inv.net_amount),
      currency: inv.currency,
      status: inv.status,
      issuedAt: inv.issued_at,
    }));
  }
}
