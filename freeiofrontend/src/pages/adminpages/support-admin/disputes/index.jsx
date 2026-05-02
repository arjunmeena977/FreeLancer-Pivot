import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

const statusClassMap = {
  open: "bg-warning",
  under_review: "bg-info",
  resolved: "bg-success",
  closed: "bg-secondary",
};

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

function formatCurrency(value) {
  const amount = Number(value || 0);
  return `$${amount.toLocaleString()}`;
}

function displayStatus(status) {
  return String(status || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function SupportDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [apiError, setApiError] = useState("");
  const [resolvingId, setResolvingId] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [decisionNote, setDecisionNote] = useState("");
  const [splitAmount, setSplitAmount] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDisputes = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load disputes.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/support/disputes`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load disputes");
        }

        if (isMounted) {
          setDisputes(Array.isArray(data.disputes) ? data.disputes : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load disputes.");
        }
      }
    };

    loadDisputes();

    return () => {
      isMounted = false;
    };
  }, []);

  const totals = useMemo(() => {
    const open = disputes.filter((item) => item.status === "open" || item.status === "under_review").length;
    const resolved = disputes.filter((item) => item.status === "resolved").length;
    const closed = disputes.filter((item) => item.status === "closed").length;

    return {
      total: disputes.length,
      open,
      resolved,
      closed,
    };
  }, [disputes]);

  const openReview = async (disputeId) => {
    try {
      setResolvingId(disputeId);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/support/disputes/${disputeId}/review`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to load dispute review.");
      }

      setReviewData(data.review || null);
      setDecisionNote("");
      setSplitAmount("");
    } catch (error) {
      setApiError(error.message || "Failed to load dispute review.");
    } finally {
      setResolvingId(null);
    }
  };

  const finalizeDispute = async (disputeId, outcome) => {
    try {
      setResolvingId(disputeId);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/support/disputes/${disputeId}/finalize`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          outcome,
          decisionNote: decisionNote || "Resolved by support admin",
          splitFreelancerAmount: outcome === "split_settlement" ? Number(splitAmount) : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to resolve dispute.");
      }

      setDisputes((prev) => prev.map((item) => (item.id === disputeId ? { ...item, ...(data.dispute || {}) } : item)));
      setReviewData(null);
      setDecisionNote("");
      setSplitAmount("");
    } catch (error) {
      setApiError(error.message || "Failed to finalize dispute.");
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <AdminDashboardLayout adminRole="support_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2 className="mb-1">Disputes</h2>
              <p className="text-muted">Manage and resolve user disputes efficiently</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb40">
          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Disputes</div>
                <div className="stat-value">{totals.total}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-balance-scale"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Open / Review</div>
                <div className="stat-value">{totals.open}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-exclamation-triangle"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Resolved</div>
                <div className="stat-value">{totals.resolved}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="flaticon-tick"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Closed</div>
                <div className="stat-value">{totals.closed}</div>
              </div>
              <div className="stat-icon bg-secondary">
                <i className="flaticon-flag"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Recent Disputes</h4>
              </div>

              <div className="table-responsive">
                {apiError && <div className="text-danger mb10">{apiError}</div>}
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Dispute ID</th>
                      <th>Project</th>
                      <th>Client</th>
                      <th>Freelancer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {disputes.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center text-muted">
                          No disputes found.
                        </td>
                      </tr>
                    ) : (
                      disputes.map((item) => (
                        <tr key={item.id}>
                          <td>{String(item.id).slice(0, 8)}</td>
                          <td>{item.project || "N/A"}</td>
                          <td>{item.client || "N/A"}</td>
                          <td>{item.freelancer || "N/A"}</td>
                          <td>{formatCurrency(item.amount)}</td>
                          <td>
                            <span className={`badge ${statusClassMap[item.status] || "bg-light"}`}>
                              {displayStatus(item.status)}
                            </span>
                          </td>
                          <td>{formatDate(item.createdAt)}</td>
                          <td>
                            {item.status === "resolved" || item.status === "closed" ? (
                              <span className="text-muted">Resolved</span>
                            ) : (
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => openReview(item.id)}
                                disabled={resolvingId === item.id}
                              >
                                {resolvingId === item.id ? "Loading..." : "Review"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {reviewData && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.45)" }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Dispute Review • {String(reviewData?.dispute?.dispute_id || "").slice(0, 8)}</h5>
                <button type="button" className="btn-close" onClick={() => setReviewData(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-4">
                    <h6>Dispute</h6>
                    <p className="mb-1"><strong>Reason:</strong> {reviewData?.dispute?.reason}</p>
                    <p className="mb-1"><strong>Description:</strong> {reviewData?.dispute?.description}</p>
                    <p className="mb-1"><strong>Amount:</strong> {formatCurrency(reviewData?.dispute?.amount_disputed)}</p>
                  </div>
                  <div className="col-md-4">
                    <h6>Milestones</h6>
                    <ul className="small mb-0">
                      {(reviewData?.milestones || []).map((m) => (
                        <li key={m.milestone_id}>{m.title} • {m.status} • {formatCurrency(m.amount)}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="col-md-4">
                    <h6>Evidence</h6>
                    <ul className="small mb-0">
                      {(reviewData?.evidenceRecords || []).map((e) => (
                        <li key={e.evidence_id}><a href={e.file_path} target="_blank" rel="noreferrer">{e.original_name || "file"}</a></li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-3">
                  <h6>Chat History</h6>
                  <div className="border rounded p-2" style={{ maxHeight: 220, overflowY: "auto" }}>
                    {(reviewData?.chatHistory || []).map((msg) => (
                      <div key={msg.message_id} className="mb-2">
                        <strong>{msg.sender_name || "User"}:</strong> {msg.message_text}
                        <div className="text-muted small">{formatDate(msg.created_at)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <label className="form-label">Admin Decision Note</label>
                  <textarea className="form-control" rows={3} value={decisionNote} onChange={(e) => setDecisionNote(e.target.value)} />
                </div>

                <div className="mt-3">
                  <label className="form-label">Split Amount to Freelancer (for split settlement)</label>
                  <input className="form-control" value={splitAmount} onChange={(e) => setSplitAmount(e.target.value)} placeholder="e.g. 250" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setReviewData(null)}>Cancel</button>
                <button className="btn btn-success" onClick={() => finalizeDispute(reviewData?.dispute?.dispute_id, "release_to_freelancer")}>Release to Freelancer</button>
                <button className="btn btn-warning" onClick={() => finalizeDispute(reviewData?.dispute?.dispute_id, "split_settlement")}>Split Settlement</button>
                <button className="btn btn-danger" onClick={() => finalizeDispute(reviewData?.dispute?.dispute_id, "refund_to_client")}>Refund to Client</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
