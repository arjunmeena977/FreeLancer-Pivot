import { pool } from "../config/db.js";
import { WalletRepo } from "../repositories/wallet.repo.js";
import { TransactionRepo } from "../repositories/transaction.repo.js";
import { EscrowRepo } from "../repositories/escrow.repo.js";
import { MilestoneRepo } from "../repositories/milestone.repo.js";
import { ProjectRepo } from "../repositories/project.repo.js";
import { DisputeRepo } from "../repositories/dispute.repo.js";
import { EmailService } from "./email.service.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function toDisputeDTO(row) {
  if (!row) return null;
  return {
    id: row.dispute_id,
    projectId: row.project_id,
    clientId: row.client_id,
    freelancerId: row.freelancer_id,
    project: row.project_title || "N/A",
    client: row.client_email || "N/A",
    freelancer: row.freelancer_email || "N/A",
    amount: row.amount_disputed !== null ? Number(row.amount_disputed) : 0,
    status: row.status,
    decisionOutcome: row.decision_outcome || null,
    releaseToFreelancer: row.release_to_freelancer !== null ? Number(row.release_to_freelancer) : 0,
    refundToClient: row.refund_to_client !== null ? Number(row.refund_to_client) : 0,
    decisionNotes: row.decision_notes || null,
    resolvedByAdminId: row.resolved_by_admin_id || null,
    createdAt: row.created_at,
    reason: row.reason,
    description: row.description,
    resolution: row.resolution,
  };
}

function buildDisputeDecisionTemplate({ recipientName, projectTitle, outcome, releaseAmount, refundAmount, note }) {
  const readableOutcome = String(outcome || "").replace(/_/g, " ");
  return {
    subject: `Dispute Decision Updated - ${projectTitle || "Project"}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 20px; color: #1f2937;">
        <h2 style="color:#1d78d3; margin-bottom: 12px;">Dispute Resolution Decision</h2>
        <p>Hello ${recipientName || "User"},</p>
        <p>Your dispute for <strong>${projectTitle || "Project"}</strong> has been finalized by support admin.</p>
        <ul>
          <li><strong>Outcome:</strong> ${readableOutcome}</li>
          <li><strong>Release to freelancer:</strong> $${Number(releaseAmount || 0).toFixed(2)}</li>
          <li><strong>Refund to client:</strong> $${Number(refundAmount || 0).toFixed(2)}</li>
        </ul>
        <p><strong>Admin note:</strong> ${note || "No additional note provided."}</p>
        <p style="margin-top:16px;">This decision has been stored permanently in your dispute history for audit purposes.</p>
      </div>
    `,
    text: `Dispute resolved for ${projectTitle || "Project"}. Outcome: ${readableOutcome}. Release: $${Number(releaseAmount || 0).toFixed(2)}. Refund: $${Number(refundAmount || 0).toFixed(2)}. Note: ${note || "No additional note provided."}`,
  };
}

function toTicketDTO(row) {
  if (!row) return null;
  return {
    id: row.ticket_id,
    subject: row.subject,
    customer: row.user_email || "N/A",
    priority: row.priority || "medium",
    status: row.status,
    assigned: row.assigned_name || "Unassigned",
    createdAt: row.created_at,
    details: row.details || "",
  };
}

function toReportDTO(row) {
  if (!row) return null;
  return {
    id: row.report_id,
    reportedUser: row.reported_email || "N/A",
    reportedBy: row.reporter_email || "N/A",
    reason: row.reason,
    status: row.status,
    reportedOn: row.created_at,
    actionTaken: row.action_taken || "",
    description: row.description || "",
  };
}

function toConversationDTO(row) {
  if (!row) return null;
  return {
    id: row.ticket_id,
    name: row.customer_name || "Unknown",
    message: row.last_message || "",
    time: row.last_message_at || row.created_at,
    status: row.status,
    customerEmail: row.user_email || "N/A",
  };
}

function toMessageDTO(row) {
  if (!row) return null;
  return {
    id: row.message_id,
    ticketId: row.ticket_id,
    senderName: row.sender_name || "Admin",
    text: row.message_text,
    createdAt: row.created_at,
    isAdmin: row.is_admin_sender,
  };
}

export class AdminSupportService {
  static async getDisputes() {
    const result = await pool.query(
      `SELECT d.*, p.title AS project_title,
              c.user_email AS client_email,
              f.user_email AS freelancer_email
       FROM disputes d
       LEFT JOIN projects p ON d.project_id = p.project_id
       LEFT JOIN accounts c ON d.client_id = c.user_id
       LEFT JOIN accounts f ON d.freelancer_id = f.user_id
       ORDER BY d.created_at DESC`
    );

    return result.rows.map(toDisputeDTO);
  }

  static async resolveDispute(disputeId, resolution, favorUserId = null) {
    if (!disputeId) throw httpError(400, "disputeId is required");

    const result = await pool.query(
      `UPDATE disputes
       SET status = 'resolved',
           resolution = $1,
           resolved_in_favor_of = $2,
           resolved_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE dispute_id = $3
       RETURNING *`,
      [resolution || "Resolved by support admin", favorUserId, disputeId]
    );

    if (result.rows.length === 0) throw httpError(404, "Dispute not found");
    return toDisputeDTO(result.rows[0]);
  }

  static async getDisputeReview(disputeId) {
    if (!disputeId) throw httpError(400, "disputeId is required");

    const dispute = await DisputeRepo.findById(disputeId);
    if (!dispute) throw httpError(404, "Dispute not found");

    const [milestones, evidenceRecords, decisionLogs, conversationMessages] = await Promise.all([
      MilestoneRepo.findByProject(dispute.project_id),
      DisputeRepo.getEvidenceRecords(disputeId),
      DisputeRepo.getDecisionLogs(disputeId),
      pool.query(
        `SELECT m.message_id, m.conversation_id, m.sender_id, m.message_text, m.attachments, m.created_at,
                a.user_name AS sender_name, a.user_email AS sender_email
         FROM conversations c
         JOIN messages m ON m.conversation_id = c.conversation_id
         LEFT JOIN accounts a ON a.user_id = m.sender_id
         WHERE c.project_id = $1
           AND ((c.participant_1 = $2 AND c.participant_2 = $3)
             OR (c.participant_1 = $3 AND c.participant_2 = $2))
         ORDER BY m.created_at ASC`,
        [dispute.project_id, dispute.client_id, dispute.freelancer_id]
      ),
    ]);

    return {
      dispute,
      milestones,
      chatHistory: conversationMessages.rows,
      evidenceRecords,
      decisionLogs,
    };
  }

  static async finalizeDispute({ disputeId, adminUserId, outcome, decisionNote, splitFreelancerAmount = null }) {
    if (!disputeId) throw httpError(400, "disputeId is required");
    if (!adminUserId) throw httpError(401, "Unauthorized");

    const supportedOutcomes = ["release_to_freelancer", "refund_to_client", "split_settlement"];
    if (!supportedOutcomes.includes(outcome)) {
      throw httpError(400, `outcome must be one of: ${supportedOutcomes.join(", ")}`);
    }

    const dispute = await DisputeRepo.findById(disputeId);
    if (!dispute) throw httpError(404, "Dispute not found");

    const project = await ProjectRepo.findById(dispute.project_id);
    if (!project) throw httpError(404, "Project not found");

    const totalFunded = await EscrowRepo.getProjectEscrowTotal(project.project_id);
    const totalReleased = await EscrowRepo.getReleasedTotal(project.project_id);
    const availableInEscrow = Math.max(0, Number(totalFunded) - Number(totalReleased));

    let releaseToFreelancer = 0;
    let refundToClient = 0;

    if (outcome === "release_to_freelancer") {
      releaseToFreelancer = availableInEscrow;
      refundToClient = 0;
    } else if (outcome === "refund_to_client") {
      releaseToFreelancer = 0;
      refundToClient = availableInEscrow;
    } else {
      const requestedSplit = Number(splitFreelancerAmount);
      if (Number.isNaN(requestedSplit)) {
        throw httpError(400, "splitFreelancerAmount is required for split_settlement");
      }
      if (requestedSplit < 0 || requestedSplit > availableInEscrow) {
        throw httpError(400, "splitFreelancerAmount must be between 0 and available escrow amount");
      }
      releaseToFreelancer = requestedSplit;
      refundToClient = Math.max(0, availableInEscrow - requestedSplit);
    }

    let releaseTransaction = null;
    if (releaseToFreelancer > 0 && project.freelancer_id) {
      const wallet = await WalletRepo.getOrCreate(project.freelancer_id);
      releaseTransaction = await TransactionRepo.create({
        wallet_id: wallet.wallet_id,
        project_id: project.project_id,
        type: "release",
        amount: releaseToFreelancer,
        status: "completed",
        description: `Dispute settlement release (${outcome})`,
        reference_id: disputeId,
      });

      await WalletRepo.updateBalance(project.freelancer_id, {
        available_balance: Number(wallet.available_balance || 0) + Number(releaseToFreelancer),
        total_earned: Number(wallet.total_earned || 0) + Number(releaseToFreelancer),
      });
    }

    // Escrow status update (high-level state for project deposits)
    let escrowStatus = "held";
    if (outcome === "release_to_freelancer") escrowStatus = "released";
    if (outcome === "refund_to_client") escrowStatus = "refunded";
    if (outcome === "split_settlement") escrowStatus = "partially_released";

    await pool.query(
      `UPDATE escrow_deposits
       SET status = $1,
           released_at = CASE WHEN $1 IN ('released', 'partially_released') THEN CURRENT_TIMESTAMP ELSE released_at END,
           updated_at = CURRENT_TIMESTAMP
       WHERE project_id = $2 AND status IN ('held', 'partially_released')`,
      [escrowStatus, project.project_id]
    );

    const resolvedInFavorOf =
      outcome === "release_to_freelancer"
        ? dispute.freelancer_id
        : outcome === "refund_to_client"
          ? dispute.client_id
          : null;

    const updateResult = await pool.query(
      `UPDATE disputes
       SET status = 'resolved',
           resolution = $1,
           decision_outcome = $2,
           release_to_freelancer = $3,
           refund_to_client = $4,
           decision_notes = $5,
           resolved_in_favor_of = $6,
           resolved_by_admin_id = $7,
           resolved_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE dispute_id = $8
       RETURNING *`,
      [
        decisionNote || "Resolved by support admin",
        outcome,
        releaseToFreelancer,
        refundToClient,
        decisionNote || null,
        resolvedInFavorOf,
        adminUserId,
        disputeId,
      ]
    );

    if (updateResult.rows.length === 0) throw httpError(404, "Dispute not found");

    const usersResult = await pool.query(
      `SELECT user_id, user_email, COALESCE(first_name, user_name, 'User') AS display_name
       FROM accounts
       WHERE user_id IN ($1, $2)`,
      [dispute.client_id, dispute.freelancer_id]
    );
    const usersById = new Map(usersResult.rows.map((u) => [u.user_id, u]));

    let emailSentClient = false;
    let emailSentFreelancer = false;

    const clientUser = usersById.get(dispute.client_id);
    const freelancerUser = usersById.get(dispute.freelancer_id);

    if (clientUser?.user_email) {
      try {
        await EmailService.sendCustomEmail(
          clientUser.user_email,
          buildDisputeDecisionTemplate({
            recipientName: clientUser.display_name,
            projectTitle: project.title,
            outcome,
            releaseAmount: releaseToFreelancer,
            refundAmount: refundToClient,
            note: decisionNote,
          })
        );
        emailSentClient = true;
      } catch (emailError) {
        console.error("[AdminSupportService.finalizeDispute] Failed to send client email:", emailError.message);
      }
    }

    if (freelancerUser?.user_email) {
      try {
        await EmailService.sendCustomEmail(
          freelancerUser.user_email,
          buildDisputeDecisionTemplate({
            recipientName: freelancerUser.display_name,
            projectTitle: project.title,
            outcome,
            releaseAmount: releaseToFreelancer,
            refundAmount: refundToClient,
            note: decisionNote,
          })
        );
        emailSentFreelancer = true;
      } catch (emailError) {
        console.error("[AdminSupportService.finalizeDispute] Failed to send freelancer email:", emailError.message);
      }
    }

    const decisionLog = await DisputeRepo.addDecisionLog({
      dispute_id: disputeId,
      admin_user_id: adminUserId,
      outcome,
      release_to_freelancer: releaseToFreelancer,
      refund_to_client: refundToClient,
      decision_note: decisionNote,
      evidence_summary: `Chat messages + milestones reviewed by admin ${adminUserId}`,
      email_sent_client: emailSentClient,
      email_sent_freelancer: emailSentFreelancer,
      metadata: {
        project_id: project.project_id,
        availableInEscrow,
        release_transaction_id: releaseTransaction?.transaction_id || null,
      },
    });

    return {
      dispute: toDisputeDTO(updateResult.rows[0]),
      releaseToFreelancer,
      refundToClient,
      availableInEscrow,
      emailSentClient,
      emailSentFreelancer,
      decisionLog,
    };
  }

  static async getTickets() {
    const result = await pool.query(
      `SELECT t.*, u.user_email,
              COALESCE(a.user_name, a.user_email) AS assigned_name
       FROM support_tickets t
       LEFT JOIN accounts u ON t.user_id = u.user_id
       LEFT JOIN accounts a ON t.assigned_to = a.user_id
       ORDER BY t.created_at DESC`
    );

    return result.rows.map(toTicketDTO);
  }

  static async updateTicket(ticketId, updates = {}) {
    if (!ticketId) throw httpError(400, "ticketId is required");

    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(updates.status);
    }

    if (updates.assignedTo !== undefined) {
      fields.push(`assigned_to = $${paramIndex++}`);
      values.push(updates.assignedTo || null);
    }

    if (fields.length === 0) throw httpError(400, "No valid updates provided");

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(ticketId);

    const result = await pool.query(
      `UPDATE support_tickets
       SET ${fields.join(", ")}
       WHERE ticket_id = $${paramIndex}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) throw httpError(404, "Ticket not found");
    return toTicketDTO(result.rows[0]);
  }

  static async getUserReports() {
    const result = await pool.query(
      `SELECT r.*, ru.user_email AS reported_email, rb.user_email AS reporter_email
       FROM support_user_reports r
       LEFT JOIN accounts ru ON r.reported_user_id = ru.user_id
       LEFT JOIN accounts rb ON r.reported_by = rb.user_id
       ORDER BY r.created_at DESC`
    );

    return result.rows.map(toReportDTO);
  }

  static async updateUserReport(reportId, updates = {}) {
    if (!reportId) throw httpError(400, "reportId is required");

    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(updates.status);
    }

    if (updates.actionTaken !== undefined) {
      fields.push(`action_taken = $${paramIndex++}`);
      values.push(updates.actionTaken || null);
    }

    if (fields.length === 0) throw httpError(400, "No valid updates provided");

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(reportId);

    const result = await pool.query(
      `UPDATE support_user_reports
       SET ${fields.join(", ")}
       WHERE report_id = $${paramIndex}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) throw httpError(404, "Report not found");
    return toReportDTO(result.rows[0]);
  }

  static async getConversations() {
    const result = await pool.query(
      `SELECT t.ticket_id, t.status, t.created_at,
              u.user_email,
              COALESCE(u.user_name, u.user_email, 'Unknown') AS customer_name,
              COALESCE(last_msg.message_text, t.details, '') AS last_message,
              COALESCE(last_msg.created_at, t.created_at) AS last_message_at
       FROM support_tickets t
       LEFT JOIN accounts u ON t.user_id = u.user_id
       LEFT JOIN LATERAL (
         SELECT stm.message_text, stm.created_at
         FROM support_ticket_messages stm
         WHERE stm.ticket_id = t.ticket_id
         ORDER BY stm.created_at DESC
         LIMIT 1
       ) last_msg ON TRUE
       ORDER BY COALESCE(last_msg.created_at, t.created_at) DESC`
    );

    return result.rows.map(toConversationDTO);
  }

  static async getConversationMessages(ticketId) {
    if (!ticketId) throw httpError(400, "ticketId is required");

    const result = await pool.query(
      `SELECT stm.*, COALESCE(a.user_name, a.user_email, 'Admin') AS sender_name,
              (a.user_type IN ('admin', 'subadmin')) AS is_admin_sender
       FROM support_ticket_messages stm
       LEFT JOIN accounts a ON stm.sender_id = a.user_id
       WHERE stm.ticket_id = $1
       ORDER BY stm.created_at ASC`,
      [ticketId]
    );

    return result.rows.map(toMessageDTO);
  }

  static async sendMessage(ticketId, senderId, messageText) {
    if (!ticketId) throw httpError(400, "ticketId is required");
    if (!senderId) throw httpError(401, "Unauthorized");

    const text = String(messageText || "").trim();
    if (!text) throw httpError(400, "message is required");

    const ticketCheck = await pool.query(
      `SELECT ticket_id FROM support_tickets WHERE ticket_id = $1`,
      [ticketId]
    );

    if (ticketCheck.rows.length === 0) throw httpError(404, "Ticket not found");

    const result = await pool.query(
      `INSERT INTO support_ticket_messages (ticket_id, sender_id, message_text)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [ticketId, senderId, text]
    );

    await pool.query(
      `UPDATE support_tickets
       SET updated_at = CURRENT_TIMESTAMP,
           status = CASE WHEN status = 'open' THEN 'in_progress' ELSE status END
       WHERE ticket_id = $1`,
      [ticketId]
    );

    return toMessageDTO({
      ...result.rows[0],
      sender_name: "Admin",
      is_admin_sender: true,
    });
  }
}
