import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { downloadInvoicePdf } from "@/utils/invoicePdf";
import { getUserInvoices } from "@/services/milestoneService";

const metadata = {
  title: "Freeio - Invoices",
};

const statusBadge = (status) => {
  switch (status) {
    case "paid":
      return <span className="badge bg-success">Paid</span>;
    case "issued":
      return <span className="badge bg-info">Issued</span>;
    case "pending":
      return <span className="badge bg-warning text-dark">Pending</span>;
    case "cancelled":
      return <span className="badge bg-secondary">Cancelled</span>;
    case "refunded":
      return <span className="badge bg-danger">Refunded</span>;
    default:
      return <span className="badge bg-secondary">{status}</span>;
  }
};

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserInvoices("client")
      .then((data) => setInvoices(data))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = (inv) => {
    try {
      downloadInvoicePdf({
        id: inv.invoiceNumber,
        date: inv.issuedAt ? new Date(inv.issuedAt).toISOString().slice(0, 10) : "",
        amount: inv.grossAmount,
        currency: inv.currency || "USD",
        method: "Platform",
        status: inv.status,
        items: [
          { description: inv.milestoneTitle || inv.projectTitle || "Milestone payment", qty: 1, unitPrice: inv.grossAmount },
          { description: `Platform fee (${(inv.commissionRate * 100).toFixed(0)}%)`, qty: 1, unitPrice: -inv.commissionAmount },
        ],
      });
    } catch (e) {
      console.error("Failed to download invoice:", e);
      alert("Failed to generate invoice PDF. Please try again.");
    }
  };

  const totalPaid = invoices.filter((i) => i.status === "paid").reduce((a, b) => a + (b.grossAmount || 0), 0);
  const totalIssued = invoices.filter((i) => i.status === "issued").reduce((a, b) => a + (b.grossAmount || 0), 0);
  const totalCommission = invoices.reduce((a, b) => a + (b.commissionAmount || 0), 0);

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="container-fluid py-4">
          
          {/* PAGE HEADER */}
          <h1 className="h3 mb-1">Invoices</h1>
          <p className="text-muted mb-4">
            View your payment history and download invoices.
          </p>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <>
              {/* INVOICES TABLE */}
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-striped table-hover align-middle">
                      <thead>
                        <tr>
                          <th>Invoice #</th>
                          <th>Date</th>
                          <th>Project / Milestone</th>
                          <th>Gross</th>
                          <th>Fee (15%)</th>
                          <th>Net</th>
                          <th>Status</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {invoices.map((inv) => (
                          <tr key={inv.invoiceId}>
                            <td>
                              <strong>{inv.invoiceNumber}</strong>
                            </td>
                            <td>{inv.issuedAt ? new Date(inv.issuedAt).toLocaleDateString() : "—"}</td>
                            <td>
                              <div>{inv.projectTitle || "—"}</div>
                              {inv.milestoneTitle && (
                                <small className="text-muted">{inv.milestoneTitle}</small>
                              )}
                            </td>
                            <td>{inv.currency} {inv.grossAmount?.toFixed(2)}</td>
                            <td className="text-danger">{inv.currency} {inv.commissionAmount?.toFixed(2)}</td>
                            <td className="text-success">{inv.currency} {inv.netAmount?.toFixed(2)}</td>
                            <td>{statusBadge(inv.status)}</td>

                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm"
                                onClick={() => handleDownload(inv)}
                              >
                                Download PDF
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {invoices.length === 0 && (
                    <div className="alert alert-light mt-3">
                      You have no invoices yet. Invoices are automatically generated when milestone payments are released.
                    </div>
                  )}
                </div>
              </div>

              {/* PAYMENT SUMMARY */}
              <div className="row mt-4 g-3">
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded shadow-sm">
                    <h6 className="mb-1">Total Paid</h6>
                    <h4 className="mb-0 text-success">
                      USD {totalPaid.toFixed(2)}
                    </h4>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 bg-light rounded shadow-sm">
                    <h6 className="mb-1">Total Issued</h6>
                    <h4 className="mb-0 text-info">
                      USD {totalIssued.toFixed(2)}
                    </h4>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 bg-light rounded shadow-sm">
                    <h6 className="mb-1">Platform Fees</h6>
                    <h4 className="mb-0 text-warning">
                      USD {totalCommission.toFixed(2)}
                    </h4>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </ClientDashboardLayout>
    </>
  );
}
