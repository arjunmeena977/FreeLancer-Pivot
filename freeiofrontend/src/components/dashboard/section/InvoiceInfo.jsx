import { useEffect, useState } from "react";
import Pagination1 from "@/components/section/Pagination1";
import DashboardNavigation from "../header/DashboardNavigation";
import { downloadInvoicePdf } from "@/utils/invoicePdf";
import { getUserInvoices, getInvoiceById } from "@/services/milestoneService";

export default function InvoiceInfo({ invoiceId }) {
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (invoiceId) {
      getInvoiceById(invoiceId, "freelancer")
        .then((inv) => setSelectedInvoice(inv))
        .finally(() => setLoading(false));
    } else {
      getUserInvoices("freelancer")
        .then((data) => setInvoices(data))
        .finally(() => setLoading(false));
    }
  }, [invoiceId]);

  const handleDownload = (inv) => {
    try {
      downloadInvoicePdf({
        id: inv.invoiceNumber || inv.invoiceId,
        date: inv.issuedAt ? new Date(inv.issuedAt).toISOString().slice(0, 10) : "",
        amount: inv.grossAmount || inv.netAmount,
        currency: inv.currency || "USD",
        status: inv.status,
        items: [
          { description: inv.milestoneTitle || inv.projectTitle || "Milestone payment", qty: 1, unitPrice: inv.grossAmount },
          { description: `Platform fee (${((inv.commissionRate || 0.15) * 100).toFixed(0)}%)`, qty: 1, unitPrice: -(inv.commissionAmount || 0) },
        ],
      });
    } catch (e) {
      console.error("Failed to download invoice:", e);
      alert("Failed to generate invoice PDF. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12"><DashboardNavigation /></div>
        </div>
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard__content hover-bgc-color">
      {/* Top Navigation */}
      <div className="row pb40">
        <div className="col-lg-12">
          <DashboardNavigation />
        </div>
      </div>

      {/* Title */}
      <div className="row align-items-center justify-content-between pb40">
        <div className="col-xl-4">
          <div className="dashboard_title_area">
            <h2>{invoiceId ? "Invoice Details" : "Invoice"}</h2>
            <p className="text">
              {invoiceId ? "Invoice information" : "List of invoices"}
            </p>
          </div>
        </div>
      </div>

      {/* ================= LIST VIEW ================= */}
      {!invoiceId && (
        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden">
              <div className="packages_table table-responsive">
                <table className="table-style3 table at-savesearch">
                  <thead className="t-head">
                    <tr>
                      <th>Invoice #</th>
                      <th>Date</th>
                      <th>Project / Milestone</th>
                      <th>Gross</th>
                      <th>Fee (15%)</th>
                      <th>Net (You Receive)</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody className="t-body">
                    {invoices.map((item) => (
                      <tr key={item.invoiceId}>
                        <td>{item.invoiceNumber}</td>
                        <td>{item.issuedAt ? new Date(item.issuedAt).toLocaleDateString() : "—"}</td>
                        <td>
                          <div>{item.projectTitle || "—"}</div>
                          {item.milestoneTitle && <small className="text-muted">{item.milestoneTitle}</small>}
                        </td>
                        <td>${item.grossAmount?.toFixed(2)}</td>
                        <td className="text-danger">-${item.commissionAmount?.toFixed(2)}</td>
                        <td className="text-success">${item.netAmount?.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${item.status === "paid" ? "bg-success" : "bg-info"}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            onClick={() => handleDownload(item)}
                          >
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {invoices.length === 0 && (
                  <div className="text-center py-4 text-muted">
                    No invoices yet. Invoices are auto-generated when clients release milestone payments.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= DETAILS VIEW ================= */}
      {invoiceId && selectedInvoice && (
        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <h4 className="mb-0">Invoice #{selectedInvoice.invoiceNumber}</h4>
                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm"
                  onClick={() => handleDownload(selectedInvoice)}
                >
                  Download PDF
                </button>
              </div>

              <ul className="list-style-type mt-3">
                <li>
                  <strong>Project:</strong> {selectedInvoice.projectTitle || "—"}
                </li>
                <li>
                  <strong>Milestone:</strong> {selectedInvoice.milestoneTitle || "—"}
                </li>
                <li>
                  <strong>Date:</strong>{" "}
                  {selectedInvoice.issuedAt ? new Date(selectedInvoice.issuedAt).toLocaleDateString() : "—"}
                </li>
                <li>
                  <strong>Client:</strong> {selectedInvoice.payerName || "—"}
                </li>
                <li>
                  <strong>Freelancer:</strong> {selectedInvoice.payeeName || "—"}
                </li>
                <li>
                  <strong>Gross Amount:</strong> ${selectedInvoice.grossAmount?.toFixed(2)}
                </li>
                <li>
                  <strong>Platform Fee ({((selectedInvoice.commissionRate || 0.15) * 100).toFixed(0)}%):</strong>{" "}
                  <span className="text-danger">-${selectedInvoice.commissionAmount?.toFixed(2)}</span>
                </li>
                <li>
                  <strong>Net Amount (You Receive):</strong>{" "}
                  <span className="text-success">${selectedInvoice.netAmount?.toFixed(2)}</span>
                </li>
                <li>
                  <strong>Status:</strong>{" "}
                  <span className={`badge ${selectedInvoice.status === "paid" ? "bg-success" : "bg-info"}`}>
                    {selectedInvoice.status}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ================= NOT FOUND ================= */}
      {invoiceId && !selectedInvoice && (
        <div className="row">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30">
              <h4>Invoice not found</h4>
              <p>No invoice exists for ID: {invoiceId}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
