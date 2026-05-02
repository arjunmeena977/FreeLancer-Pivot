import { MilestoneRepo } from "../repositories/milestone.repo.js";
import { ProjectRepo } from "../repositories/project.repo.js";
import { WalletRepo } from "../repositories/wallet.repo.js";
import { TransactionRepo } from "../repositories/transaction.repo.js";
import { InvoiceRepo } from "../repositories/invoice.repo.js";
import { NotificationService } from "./notification.service.js";
import { pool } from "../config/db.js";

const COMMISSION_RATE = 0.15;

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function coerceMoney(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (Number.isNaN(n)) return null;
  return n;
}

function toMilestoneDTO(row) {
  if (!row) return null;

  const status = row.status === "disputed" ? "rejected" : row.status;

  return {
    _id: row.milestone_id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    amount: row.amount !== null && row.amount !== undefined ? Number(row.amount) : 0,
    dueDate: row.due_date,
    status,
    completionDate: row.completion_date,
    approvalDate: row.approval_date,
    order: row.order_index,
    deliverables: row.deliverables || [],
    completionNotes: row.completion_notes || null,
    approvalNotes: row.approval_notes || null,
    rejectionReason: row.rejection_reason || null,
    rejectionFeedback: row.rejection_feedback || null,
    paymentReleased: !!row.payment_released,
    paymentReleasedAt: row.payment_released_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getProjectAndAssertAccess(projectId, userId) {
  const project = await ProjectRepo.findById(projectId);
  if (!project) throw httpError(404, "Project not found");

  const isParticipant = project.client_id === userId || project.freelancer_id === userId;
  if (!isParticipant) throw httpError(403, "You don't have access to this project");

  return project;
}

async function getMilestoneAndProjectAssertAccess(milestoneId, userId) {
  const milestone = await MilestoneRepo.findById(milestoneId);
  if (!milestone) throw httpError(404, "Milestone not found");

  const project = await getProjectAndAssertAccess(milestone.project_id, userId);
  return { milestone, project };
}

export class MilestoneService {
  static async createMilestone(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const {
      projectId,
      title,
      description,
      amount,
      dueDate,
      deliverables,
      order,
    } = input || {};

    if (!projectId) throw httpError(400, "projectId is required");
    if (!title || String(title).trim().length === 0) throw httpError(400, "title is required");

    const money = coerceMoney(amount);
    if (money === null || money <= 0) throw httpError(400, "amount must be greater than 0");

    await getProjectAndAssertAccess(projectId, userId);

    const existing = await MilestoneRepo.findByProject(projectId);
    const orderIndex = order || (existing?.length || 0) + 1;

    const row = await MilestoneRepo.create({
      project_id: projectId,
      title: String(title).trim(),
      description: description || null,
      amount: money,
      due_date: dueDate ? new Date(dueDate) : null,
      status: "pending",
      order_index: orderIndex,
      deliverables: Array.isArray(deliverables) ? deliverables : null,
    });

    return toMilestoneDTO(row);
  }

  static async getMilestonesByProject(projectId, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    await getProjectAndAssertAccess(projectId, userId);

    const rows = await MilestoneRepo.findByProject(projectId);
    return (rows || []).map(toMilestoneDTO);
  }

  static async updateMilestone(milestoneId, updates, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const { milestone, project } = await getMilestoneAndProjectAssertAccess(milestoneId, userId);

    // Only allow edits while pending/rejected
    if (!["pending", "rejected", "disputed"].includes(milestone.status)) {
      throw httpError(409, "Milestone cannot be edited in its current state");
    }

    // Restrict fields that can be edited via generic update
    const allowed = {
      title: updates?.title,
      description: updates?.description,
      amount: updates?.amount,
      due_date: updates?.dueDate || updates?.due_date,
      order_index: updates?.order || updates?.order_index,
      deliverables: updates?.deliverables,
    };

    if (allowed.amount !== undefined) {
      const money = coerceMoney(allowed.amount);
      if (money === null || money <= 0) throw httpError(400, "amount must be greater than 0");
      allowed.amount = money;
    }

    if (allowed.title !== undefined) {
      if (!allowed.title || String(allowed.title).trim().length === 0) {
        throw httpError(400, "title cannot be empty");
      }
      allowed.title = String(allowed.title).trim();
    }

    if (allowed.due_date !== undefined) {
      allowed.due_date = allowed.due_date ? new Date(allowed.due_date) : null;
    }

    if (allowed.deliverables !== undefined) {
      if (allowed.deliverables !== null && !Array.isArray(allowed.deliverables)) {
        throw httpError(400, "deliverables must be an array of strings");
      }
    }

    const row = await MilestoneRepo.update(milestoneId, allowed);
    return toMilestoneDTO(row);
  }

  static async deleteMilestone(milestoneId, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const { milestone } = await getMilestoneAndProjectAssertAccess(milestoneId, userId);

    if (!["pending", "rejected", "disputed"].includes(milestone.status)) {
      throw httpError(409, "Only pending/rejected milestones can be deleted");
    }

    await MilestoneRepo.delete(milestoneId);
    return true;
  }

  static async completeMilestone(milestoneId, input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const { milestone, project } = await getMilestoneAndProjectAssertAccess(milestoneId, userId);

    if (project.freelancer_id !== userId) {
      throw httpError(403, "Only the assigned freelancer can submit a milestone");
    }

    if (!["in_progress", "rejected", "disputed", "pending"].includes(milestone.status)) {
      throw httpError(409, "Milestone cannot be completed in its current state");
    }

    const completionNotes = input?.completionNotes;
    if (!completionNotes || String(completionNotes).trim().length === 0) {
      throw httpError(400, "completionNotes is required");
    }

    const update = {
      status: "completed",
      completion_date: new Date(),
      completion_notes: String(completionNotes).trim(),
      completed_by: userId,
    };

    if (Array.isArray(input?.deliverables)) {
      update.deliverables = input.deliverables;
    }

    const row = await MilestoneRepo.update(milestoneId, update);
    return toMilestoneDTO(row);
  }

  static async approveMilestone(milestoneId, input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const { milestone, project } = await getMilestoneAndProjectAssertAccess(milestoneId, userId);

    if (project.client_id !== userId) {
      throw httpError(403, "Only the client can approve a milestone");
    }

    if (milestone.status !== "completed") {
      throw httpError(409, "Milestone must be submitted before it can be approved");
    }

    const approvalNotes = input?.approvalNotes;

    const row = await MilestoneRepo.update(milestoneId, {
      status: "approved",
      approval_date: new Date(),
      approval_notes: approvalNotes ? String(approvalNotes).trim() : null,
      approved_by: userId,
    });

    return toMilestoneDTO(row);
  }

  static async rejectMilestone(milestoneId, input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const { milestone, project } = await getMilestoneAndProjectAssertAccess(milestoneId, userId);

    if (project.client_id !== userId) {
      throw httpError(403, "Only the client can reject a milestone");
    }

    if (milestone.status !== "completed") {
      throw httpError(409, "Only submitted milestones can be rejected");
    }

    const reason = input?.rejectionReason;
    if (!reason || String(reason).trim().length === 0) {
      throw httpError(400, "rejectionReason is required");
    }

    // If DB doesn't allow 'rejected' yet, fall back to 'disputed'
    const status = "rejected";

    const row = await MilestoneRepo.update(milestoneId, {
      status,
      rejection_reason: String(reason).trim(),
      rejection_feedback: input?.feedback ? String(input.feedback).trim() : null,
      rejected_by: userId,
      rejected_at: new Date(),
    });

    return toMilestoneDTO(row);
  }

  static async releaseMilestonePayment(milestoneId, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const { milestone, project } = await getMilestoneAndProjectAssertAccess(milestoneId, userId);

    if (project.client_id !== userId) {
      throw httpError(403, "Only the client can release payments");
    }

    if (milestone.status !== "approved") {
      throw httpError(409, "Milestone must be approved before payment can be released");
    }

    if (milestone.payment_released) {
      // Idempotent
      return {
        _id: null,
        milestoneId: milestone.milestone_id,
        status: "released",
        alreadyReleased: true,
      };
    }

    if (!project.freelancer_id) {
      throw httpError(409, "Project has no assigned freelancer");
    }

    // Calculate 15% platform commission
    const grossAmount = Number(milestone.amount || 0);
    const commissionAmount = Math.round(grossAmount * COMMISSION_RATE * 100) / 100;
    const netAmount = Math.round((grossAmount - commissionAmount) * 100) / 100;

    const wallet = await WalletRepo.getOrCreate(project.freelancer_id);

    // Create a transaction record (net amount credited to freelancer)
    const tx = await TransactionRepo.create({
      wallet_id: wallet.wallet_id,
      project_id: project.project_id,
      type: "release",
      amount: netAmount,
      status: "completed",
      description: `Milestone payment: ${milestone.title} (${grossAmount} - ${COMMISSION_RATE * 100}% fee)`,
      reference_id: milestone.milestone_id,
    });

    // Update wallet balances (freelancer receives net amount after commission)
    const nextAvailable = Number(wallet.available_balance || 0) + netAmount;
    const nextTotalEarned = Number(wallet.total_earned || 0) + netAmount;
    await WalletRepo.updateBalance(project.freelancer_id, {
      available_balance: nextAvailable,
      total_earned: nextTotalEarned,
    });

    // Mark milestone payment as released
    await MilestoneRepo.update(milestoneId, {
      payment_released: true,
      payment_released_at: new Date(),
    });

    // Auto-generate tax-compliant invoice
    try {
      const invoiceNumber = await InvoiceRepo.generateInvoiceNumber();
      await InvoiceRepo.create({
        invoice_number: invoiceNumber,
        project_id: project.project_id,
        milestone_id: milestone.milestone_id,
        transaction_id: tx.transaction_id,
        payer_id: project.client_id,
        payee_id: project.freelancer_id,
        gross_amount: grossAmount,
        commission_rate: COMMISSION_RATE,
        commission_amount: commissionAmount,
        net_amount: netAmount,
        currency: "USD",
        description: `Milestone: ${milestone.title}`,
        status: "paid",
      });
    } catch (invoiceErr) {
      console.error("[MilestoneService] Invoice creation failed (non-blocking):", invoiceErr.message);
    }

    // Notify freelancer/client about milestone release + payment update (non-blocking)
    try {
      await NotificationService.createMilestoneReleasedNotification(
        project.freelancer_id,
        project.title || "Project",
        milestone.title || "Milestone",
        milestone.milestone_id
      );

      await NotificationService.createPaymentUpdateNotification(
        project.client_id,
        project.title || "Project",
        milestone.title || "Milestone",
        milestone.milestone_id
      );
    } catch (notificationErr) {
      console.error("[MilestoneService] notification creation failed (non-blocking):", notificationErr.message);
    }

    return {
      _id: tx.transaction_id,
      milestoneId: milestone.milestone_id,
      grossAmount,
      commissionAmount,
      commissionRate: COMMISSION_RATE,
      netAmount,
      amount: netAmount,
      status: "released",
      date: tx.created_at,
    };
  }

  static async releaseFinalPayment(projectId, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const project = await getProjectAndAssertAccess(projectId, userId);
    if (project.client_id !== userId) {
      throw httpError(403, "Only the client can complete a project");
    }

    const milestones = await MilestoneRepo.findByProject(projectId);
    const allApproved = (milestones || []).every((m) => m.status === "approved");

    if ((milestones || []).length > 0 && !allApproved) {
      throw httpError(409, "All milestones must be approved before releasing final payment");
    }

    // Mark project completed (no extra amount tracked here)
    await pool.query(
      `UPDATE projects SET status = 'completed', completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE project_id = $1`,
      [projectId]
    );

    return { success: true, projectId, status: "completed" };
  }

  static async getPaymentHistory(projectId, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    await getProjectAndAssertAccess(projectId, userId);

    const result = await pool.query(
      `SELECT 
        t.transaction_id,
        t.amount,
        t.status,
        t.created_at,
        m.title as milestone_title,
        i.gross_amount,
        i.commission_amount,
        i.commission_rate,
        i.net_amount,
        i.invoice_number
      FROM transactions t
      LEFT JOIN milestones m ON t.reference_id = m.milestone_id::text
      LEFT JOIN invoices i ON i.transaction_id = t.transaction_id
      WHERE t.project_id = $1 AND t.type = 'release'
      ORDER BY t.created_at DESC`,
      [projectId]
    );

    return result.rows.map((r) => ({
      _id: r.transaction_id,
      milestoneTitle: r.milestone_title || "Milestone",
      amount: Number(r.amount),
      grossAmount: r.gross_amount ? Number(r.gross_amount) : null,
      commissionAmount: r.commission_amount ? Number(r.commission_amount) : null,
      commissionRate: r.commission_rate ? Number(r.commission_rate) : null,
      netAmount: r.net_amount ? Number(r.net_amount) : Number(r.amount),
      invoiceNumber: r.invoice_number || null,
      status: r.status === "completed" ? "released" : r.status,
      date: r.created_at,
    }));
  }

  static async getProjectProgress(projectId, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    await getProjectAndAssertAccess(projectId, userId);

    const rows = await MilestoneRepo.findByProject(projectId);
    const milestones = rows || [];

    const completed = milestones.filter((m) => m.status === "approved").length;
    const inProgress = milestones.filter((m) => m.status === "in_progress").length;
    const pending = milestones.filter((m) => m.status === "pending").length;
    const total = milestones.length;

    const progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      completed,
      inProgress,
      pending,
      total,
      progressPercentage,
    };
  }
}
