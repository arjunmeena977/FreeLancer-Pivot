import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const getCurrentUser = () => {
  try {
    const userJson = localStorage.getItem("user");
    if (userJson) {
      const parsed = JSON.parse(userJson);
      return {
        name: parsed.first_name ? `${parsed.first_name} ${parsed.last_name || ""}`.trim() : (parsed.user_name || parsed.email || "Customer"),
        email: parsed.email || parsed.user_email || "",
      };
    }
  } catch (error) {
    console.warn("Failed to get current user for invoice", error);
  }
  return { name: "Customer", email: "" };
};

const formatMoney = (amount, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(Number(amount));
  } catch (e) {
    return `${currency || "$"}${Number(amount).toFixed(2)}`;
  }
};

const normalizeInvoiceForPdf = (inv) => {
  // Support both shapes used in the app:
  // - Client invoices page: { id, date, amount, currency, method, status }
  // - Dashboard invoice data: { invoiceId, purchaseDate, amount, invoiceName, status }
  const invoiceNo = inv?.id || (inv?.invoiceId ? `#${inv.invoiceId}` : "INVOICE");
  const date = inv?.date || inv?.purchaseDate || new Date().toISOString().slice(0, 10);
  const currency = inv?.currency || "USD";
  const method = inv?.method || "Online";

  const statusMap = {
    1: "Pending",
    2: "Paid",
    3: "Cancelled",
    paid: "Paid",
    pending: "Pending",
    overdue: "Overdue",
  };

  const status = statusMap[inv?.status] || String(inv?.status || "Pending");
  const description = inv?.invoiceName || "Platform services";
  const amount = Number(inv?.amount || 0);

  return {
    invoiceNo: String(invoiceNo),
    date: String(date),
    currency,
    method: String(method),
    status,
    description,
    items:
      inv?.items && Array.isArray(inv.items) && inv.items.length > 0
        ? inv.items
        : [
            {
              description,
              qty: 1,
              unitPrice: amount,
            },
          ],
  };
};

/**
 * Download an invoice PDF with a clean, consistent format.
 *
 * @param {object} invoice - invoice data (any supported shape)
 * @param {object} [options]
 * @param {object} [options.seller] - seller details (defaults to platform)
 */
export const downloadInvoicePdf = (invoice, options = {}) => {
  const inv = normalizeInvoiceForPdf(invoice);
  const buyer = getCurrentUser();

  const seller = {
    name: options?.seller?.name || "Freeio / Freeio",
    email: options?.seller?.email || "billing@Freeio.com",
    website: options?.seller?.website || "https://Freeio.com",
    address:
      options?.seller?.address ||
      "Billing Department\n(Your company address here)",
  };

  const doc = new jsPDF({
    orientation: "p",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Freeio Logo (text-based branding)
  try {
    const logoX = pageWidth - 40 - 140;
    const logoY = 42;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 45, 61); // #1e2d3d dark navy
    doc.text("Freelance", logoX, logoY);
    doc.setTextColor(52, 152, 219); // #3498db blue
    doc.text("Pivot", logoX + 72, logoY);
    doc.setTextColor(0, 0, 0); // reset to black
  } catch (error) {
    console.warn("Failed to render invoice logo", error);
  }

  // ===== Header =====
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("INVOICE", 40, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(seller.name, 40, 72);
  doc.text(seller.address, 40, 86);
  if (seller.email) doc.text(seller.email, 40, 116);
  if (seller.website) doc.text(seller.website, 40, 130);

  // Right side meta box
  const rightX = pageWidth - 40;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Invoice #:", rightX - 170, 72);
  doc.text("Invoice Date:", rightX - 170, 88);
  doc.text("Status:", rightX - 170, 104);
  doc.text("Payment Method:", rightX - 170, 120);

  doc.setFont("helvetica", "normal");
  doc.text(inv.invoiceNo, rightX, 72, { align: "right" });
  doc.text(inv.date, rightX, 88, { align: "right" });
  doc.text(inv.status, rightX, 104, { align: "right" });
  doc.text(inv.method, rightX, 120, { align: "right" });

  // Divider
  doc.setDrawColor(220);
  doc.line(40, 146, pageWidth - 40, 146);

  // ===== Bill To =====
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Bill To", 40, 172);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(buyer.name || "Customer", 40, 190);
  if (buyer.email) doc.text(buyer.email, 40, 205);

  // ===== Items Table =====
  const body = inv.items.map((it) => {
    const qty = Number(it.qty || 1);
    const unit = Number(it.unitPrice || 0);
    const lineTotal = qty * unit;
    return [
      String(it.description || "Item"),
      String(qty),
      formatMoney(unit, inv.currency),
      formatMoney(lineTotal, inv.currency),
    ];
  });

  autoTable(doc, {
    startY: 230,
    head: [["Description", "Qty", "Unit Price", "Line Total"]],
    body,
    styles: {
      font: "helvetica",
      fontSize: 10,
      cellPadding: 6,
    },
    headStyles: {
      fillColor: [33, 37, 41],
      textColor: 255,
      fontStyle: "bold",
    },
    columnStyles: {
      1: { halign: "right", cellWidth: 50 },
      2: { halign: "right", cellWidth: 90 },
      3: { halign: "right", cellWidth: 90 },
    },
    margin: { left: 40, right: 40 },
  });

  const lastY = doc.lastAutoTable?.finalY || 230;

  const subtotal = inv.items.reduce(
    (sum, it) => sum + Number(it.qty || 1) * Number(it.unitPrice || 0),
    0
  );

  // For now: VAT/Tax = 0 (can be extended later)
  const tax = Number(invoice?.tax || 0);
  const total = subtotal + tax;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Subtotal:", rightX - 170, lastY + 30);
  doc.text("Tax:", rightX - 170, lastY + 46);
  doc.text("Total:", rightX - 170, lastY + 66);

  doc.setFont("helvetica", "normal");
  doc.text(formatMoney(subtotal, inv.currency), rightX, lastY + 30, {
    align: "right",
  });
  doc.text(formatMoney(tax, inv.currency), rightX, lastY + 46, {
    align: "right",
  });
  doc.setFont("helvetica", "bold");
  doc.text(formatMoney(total, inv.currency), rightX, lastY + 66, {
    align: "right",
  });

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(
    "This invoice was generated electronically and is valid without a signature.",
    40,
    800
  );

  const fileSafeNo = inv.invoiceNo.replace(/[^a-z0-9-_#]+/gi, "_");
  doc.save(`Invoice_${fileSafeNo}.pdf`);
};
