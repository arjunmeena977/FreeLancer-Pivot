import { pool } from "../config/db.js";
import { WithdrawalRepo } from "../repositories/withdrawal.repo.js";
import { TransactionRepo } from "../repositories/transaction.repo.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function toWithdrawalDTO(row) {
  if (!row) return null;
  const paymentDetails = row.payment_details || {};
  const accountValue =
    paymentDetails.account ||
    paymentDetails.email ||
    paymentDetails.bank_account ||
    paymentDetails.phone ||
    "N/A";

  return {
    id: row.withdrawal_id,
    user: row.user_email || "Unknown",
    amount: row.amount !== null && row.amount !== undefined ? Number(row.amount) : 0,
    method: row.payment_method || "N/A",
    account: accountValue,
    status: row.status,
    date: row.requested_at || row.created_at,
  };
}

function toTransactionDTO(row) {
  if (!row) return null;
  return {
    id: row.transaction_id,
    user: row.client_email || row.freelancer_email || "Unknown",
    type: row.type,
    amount: row.amount !== null && row.amount !== undefined ? Number(row.amount) : 0,
    method: row.method || row.payment_method || "N/A",
    status: row.status,
    date: row.created_at,
  };
}

function toPaymentDTO(row) {
  if (!row) return null;
  return {
    id: row.transaction_id,
    payer: row.client_email || "Unknown",
    receiver: row.freelancer_email || "Unknown",
    amount: row.amount !== null && row.amount !== undefined ? Number(row.amount) : 0,
    method: row.method || row.payment_method || "N/A",
    status: row.status,
    project: row.project_title || "N/A",
    date: row.created_at,
  };
}

function toRefundDTO(row) {
  if (!row) return null;
  return {
    id: row.transaction_id,
    transactionId: row.reference_id || row.transaction_id,
    user: row.client_email || "Unknown",
    freelancer: row.freelancer_email || "Unknown",
    amount: row.amount !== null && row.amount !== undefined ? Number(row.amount) : 0,
    reason: row.description || "N/A",
    method: row.method || row.payment_method || "N/A",
    status: row.status,
    date: row.created_at,
  };
}

export class AdminFinanceService {
  static async getWithdrawals(status) {
    const values = [];
    let whereClause = "";
    if (status) {
      values.push(status);
      whereClause = `WHERE w.status = $${values.length}`;
    }

    const result = await pool.query(
      `SELECT w.*, a.user_email
       FROM withdrawals w
       LEFT JOIN accounts a ON w.freelancer_id = a.user_id
       ${whereClause}
       ORDER BY w.requested_at DESC NULLS LAST, w.created_at DESC`,
      values
    );

    return result.rows.map(toWithdrawalDTO);
  }

  static async approveWithdrawal(withdrawalId) {
    if (!withdrawalId) throw httpError(400, "withdrawalId is required");
    const row = await WithdrawalRepo.update(withdrawalId, {
      status: "completed",
      processed_at: new Date(),
    });
    if (!row) throw httpError(404, "Withdrawal not found");
    return row;
  }

  static async rejectWithdrawal(withdrawalId) {
    if (!withdrawalId) throw httpError(400, "withdrawalId is required");
    const row = await WithdrawalRepo.update(withdrawalId, {
      status: "failed",
      processed_at: new Date(),
    });
    if (!row) throw httpError(404, "Withdrawal not found");
    return row;
  }

  static async getTransactions() {
    const result = await pool.query(
      `SELECT t.*, a.user_email as freelancer_email, c.user_email as client_email, p.title as project_title
       FROM transactions t
       LEFT JOIN wallets w ON t.wallet_id = w.wallet_id
       LEFT JOIN accounts a ON w.freelancer_id = a.user_id
       LEFT JOIN projects p ON t.project_id = p.project_id
       LEFT JOIN accounts c ON p.client_id = c.user_id
       ORDER BY t.created_at DESC`
    );
    return result.rows.map(toTransactionDTO);
  }

  static async getPayments() {
    const result = await pool.query(
      `SELECT t.*, a.user_email as freelancer_email, c.user_email as client_email, p.title as project_title
       FROM transactions t
       LEFT JOIN wallets w ON t.wallet_id = w.wallet_id
       LEFT JOIN accounts a ON w.freelancer_id = a.user_id
       LEFT JOIN projects p ON t.project_id = p.project_id
       LEFT JOIN accounts c ON p.client_id = c.user_id
       WHERE t.type IN ('credit', 'release')
       ORDER BY t.created_at DESC`
    );
    return result.rows.map(toPaymentDTO);
  }

  static async completePayment(transactionId) {
    if (!transactionId) throw httpError(400, "transactionId is required");
    const row = await TransactionRepo.update(transactionId, { status: "completed" });
    if (!row) throw httpError(404, "Payment not found");
    return row;
  }

  static async failPayment(transactionId) {
    if (!transactionId) throw httpError(400, "transactionId is required");
    const row = await TransactionRepo.update(transactionId, { status: "failed" });
    if (!row) throw httpError(404, "Payment not found");
    return row;
  }

  static async getRefunds() {
    const result = await pool.query(
      `SELECT t.*, a.user_email as freelancer_email, c.user_email as client_email, p.title as project_title
       FROM transactions t
       LEFT JOIN wallets w ON t.wallet_id = w.wallet_id
       LEFT JOIN accounts a ON w.freelancer_id = a.user_id
       LEFT JOIN projects p ON t.project_id = p.project_id
       LEFT JOIN accounts c ON p.client_id = c.user_id
       WHERE t.type = 'refund'
       ORDER BY t.created_at DESC`
    );
    return result.rows.map(toRefundDTO);
  }

  static async approveRefund(transactionId) {
    if (!transactionId) throw httpError(400, "transactionId is required");
    const row = await TransactionRepo.update(transactionId, { status: "completed" });
    if (!row) throw httpError(404, "Refund not found");
    return row;
  }

  static async rejectRefund(transactionId) {
    if (!transactionId) throw httpError(400, "transactionId is required");
    const row = await TransactionRepo.update(transactionId, { status: "failed" });
    if (!row) throw httpError(404, "Refund not found");
    return row;
  }
}
