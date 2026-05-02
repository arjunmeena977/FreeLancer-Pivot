import { pool } from "../config/db.js";

export class InvoiceRepo {
  static async create(invoice) {
    const result = await pool.query(
      `INSERT INTO invoices (
        invoice_number, project_id, milestone_id, transaction_id,
        payer_id, payee_id,
        gross_amount, commission_rate, commission_amount, net_amount,
        currency, description, status, due_date
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING *`,
      [
        invoice.invoice_number,
        invoice.project_id,
        invoice.milestone_id,
        invoice.transaction_id,
        invoice.payer_id,
        invoice.payee_id,
        invoice.gross_amount,
        invoice.commission_rate,
        invoice.commission_amount,
        invoice.net_amount,
        invoice.currency || "USD",
        invoice.description || null,
        invoice.status || "issued",
        invoice.due_date || null,
      ]
    );
    return result.rows[0];
  }

  static async findById(invoice_id) {
    const result = await pool.query(
      `SELECT i.*,
        payer.user_name  as payer_name,  payer.user_email  as payer_email,
        payee.user_name  as payee_name,  payee.user_email  as payee_email,
        p.title as project_title,
        m.title as milestone_title
       FROM invoices i
       LEFT JOIN accounts payer ON i.payer_id = payer.user_id
       LEFT JOIN accounts payee ON i.payee_id = payee.user_id
       LEFT JOIN projects p ON i.project_id = p.project_id
       LEFT JOIN milestones m ON i.milestone_id = m.milestone_id
       WHERE i.invoice_id = $1`,
      [invoice_id]
    );
    return result.rows[0] || null;
  }

  static async findByNumber(invoice_number) {
    const result = await pool.query(
      `SELECT * FROM invoices WHERE invoice_number = $1`,
      [invoice_number]
    );
    return result.rows[0] || null;
  }

  static async findByProject(project_id) {
    const result = await pool.query(
      `SELECT i.*,
        payer.user_name as payer_name,
        payee.user_name as payee_name,
        m.title as milestone_title
       FROM invoices i
       LEFT JOIN accounts payer ON i.payer_id = payer.user_id
       LEFT JOIN accounts payee ON i.payee_id = payee.user_id
       LEFT JOIN milestones m ON i.milestone_id = m.milestone_id
       WHERE i.project_id = $1
       ORDER BY i.issued_at DESC`,
      [project_id]
    );
    return result.rows;
  }

  static async findByUser(user_id, role) {
    const col = role === "client" ? "payer_id" : "payee_id";
    const result = await pool.query(
      `SELECT i.*,
        payer.user_name as payer_name,
        payee.user_name as payee_name,
        p.title as project_title,
        m.title as milestone_title
       FROM invoices i
       LEFT JOIN accounts payer ON i.payer_id = payer.user_id
       LEFT JOIN accounts payee ON i.payee_id = payee.user_id
       LEFT JOIN projects p ON i.project_id = p.project_id
       LEFT JOIN milestones m ON i.milestone_id = m.milestone_id
       WHERE i.${col} = $1
       ORDER BY i.issued_at DESC`,
      [user_id]
    );
    return result.rows;
  }

  static async generateInvoiceNumber() {
    const result = await pool.query(
      `SELECT COUNT(*) as cnt FROM invoices`
    );
    const count = parseInt(result.rows[0].cnt, 10) + 1;
    const year = new Date().getFullYear();
    return `FP-${year}-${String(count).padStart(6, "0")}`;
  }
}
