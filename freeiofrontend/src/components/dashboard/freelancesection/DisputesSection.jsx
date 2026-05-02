import { useEffect, useRef, useState } from "react";
import {
  addDisputeEvidenceFiles,
  createDispute,
  getDisputeById,
  getDisputes,
} from "@/services/freelancerApi";
import "./disputes.css";

/**
 * DisputesSection
 * - Shows disputes list with filter, search and pagination
 * - New dispute modal (title, reason, attachments)
 * - View dispute detail with message thread and reply composer
 *
 * Replace mock* functions with your API calls.
 */

export default function DisputesSection() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [filter, setFilter] = useState("all"); // all | open | under_review | resolved | rejected
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 6;

  // Modal / view states
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);

  // New dispute form
  const [newProjectId, setNewProjectId] = useState("");
  const [newReason, setNewReason] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [attachments, setAttachments] = useState([]);
  const fileRef = useRef();

  // Simple helpers / mock api
  const statusBadge = {
    open: { text: "Open", className: "badge bg-warning text-dark" },
    under_review: { text: "Under Review", className: "badge bg-info text-dark" },
    resolved: { text: "Resolved", className: "badge bg-success" },
    rejected: { text: "Rejected", className: "badge bg-danger" }
  };

  useEffect(() => {
    const loadDisputes = async () => {
      try {
        setLoading(true);
        setApiError("");
        const data = await getDisputes();
        setDisputes(Array.isArray(data) ? data : []);
      } catch (error) {
        setApiError(error?.response?.data?.error || error.message || "Failed to load disputes");
      } finally {
        setLoading(false);
      }
    };

    loadDisputes();
  }, []);

  useEffect(() => {
    if (!selectedDispute) {
      setSelectedDetails(null);
      return;
    }

    const loadDisputeDetails = async () => {
      try {
        const detail = await getDisputeById(selectedDispute);
        setSelectedDetails(detail);
      } catch (error) {
        setApiError(error?.response?.data?.error || error.message || "Failed to load dispute details");
      }
    };

    loadDisputeDetails();
  }, [selectedDispute]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setAttachments((prev) => [...prev, ...files]);
    fileRef.current.value = null;
  };

  const submitNewDispute = async () => {
    if (!newProjectId.trim() || !newReason.trim() || !newDescription.trim()) {
      alert("Project ID, reason, and description are required.");
      return;
    }

    try {
      setSubmitting(true);
      const created = await createDispute({
        project_id: newProjectId,
        reason: newReason,
        description: newDescription,
      });

      if (attachments.length > 0 && created?.dispute_id) {
        await addDisputeEvidenceFiles(created.dispute_id, attachments);
      }

      const refreshed = await getDisputes();
      setDisputes(Array.isArray(refreshed) ? refreshed : []);

      setNewProjectId("");
      setNewReason("");
      setNewDescription("");
      setAttachments([]);
      setShowNewModal(false);
      setSelectedDispute(created?.dispute_id || null);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to create dispute. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const uploadMoreEvidence = async () => {
    if (!selectedDispute || attachments.length === 0) return;

    try {
      setUploadingEvidence(true);
      await addDisputeEvidenceFiles(selectedDispute, attachments);
      const detail = await getDisputeById(selectedDispute);
      setSelectedDetails(detail);
      setAttachments([]);
    } catch (error) {
      alert(error?.response?.data?.error || "Failed to upload evidence files");
    } finally {
      setUploadingEvidence(false);
    }
  };

  // Filtering / pagination
  const filtered = disputes.filter((d) => {
    const matchesFilter = filter === "all" ? true : d.status === filter;
    const matchesQuery = `${d.reason || ""} ${d.project_title || ""} ${d.dispute_id || ""}`.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40 align-items-center">
        <div className="col-lg-6">
          <div className="dashboard_title_area">
            <h2>Disputes</h2>
            <p className="text-muted">Manage open disputes, communicate with users, and resolve issues.</p>
          </div>
        </div>

        <div className="col-lg-6 text-end">
          <button className="btn btn-primary me-2" onClick={() => setShowNewModal(true)}>
            + New Dispute
          </button>
          <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} className="form-select d-inline-block w-auto me-2">
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="under_review">Under Review</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          <input
            type="text"
            placeholder="Search disputes..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            className="form-control d-inline-block w-auto"
          />
        </div>
      </div>

      {/* List + Detail */}
      <div className="row g-4">
        {/* Left column: disputes list */}
        <div className="col-lg-5">
          <div className="card p-3">
            {loading ? (
              <p className="text-muted">Loading disputes...</p>
            ) : paged.length === 0 ? (
              <p className="text-muted">No disputes found.</p>
            ) : (
              paged.map((d) => (
                <div
                  key={d.dispute_id}
                  className={`d-flex align-items-start justify-content-between px-2 py-3 border-bottom ${selectedDispute === d.dispute_id ? "bg-light" : ""}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedDispute(d.dispute_id)}
                >
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <strong>{d.reason}</strong>
                      <small className="text-muted">({d.project_title || "Project"})</small>
                    </div>
                    <div className="text-muted small">Created: {new Date(d.created_at).toLocaleDateString()}</div>
                    <div className="text-muted small">Client: {d.client_name || "N/A"}</div>
                  </div>

                  <div className="text-end">
                    <span className={statusBadge[d.status]?.className || "badge bg-secondary"}>{statusBadge[d.status]?.text || d.status}</span>
                    <div className="small mt-2 text-muted">{String(d.dispute_id || "").slice(0, 8)}</div>
                  </div>
                </div>
              ))
            )}

            {/* Pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
              <small className="text-muted">Page {page} of {totalPages}</small>
              <div className="btn-group">
                <button className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
                <button className="btn btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: dispute detail / thread */}
        <div className="col-lg-7">
          {selectedDispute ? (
            <div className="card p-3">
              {!selectedDetails ? (
                <p className="text-muted">Loading dispute details...</p>
              ) : (
                <>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="mb-1">{selectedDetails.reason}</h5>
                      <small className="text-muted">{selectedDetails.project_title || "Project"} • {String(selectedDetails.dispute_id).slice(0, 8)}</small>
                    </div>

                    <div className="text-end">
                      <span className={statusBadge[selectedDetails.status]?.className || "badge bg-secondary"}>
                        {statusBadge[selectedDetails.status]?.text || selectedDetails.status}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3 p-3 border rounded bg-light">
                    <h6 className="mb-2">Description</h6>
                    <p className="mb-0">{selectedDetails.description}</p>
                  </div>

                  <div className="mb-3 p-3 border rounded">
                    <h6 className="mb-2">Evidence Files</h6>
                    {Array.isArray(selectedDetails.evidence_records) && selectedDetails.evidence_records.length > 0 ? (
                      <ul className="mb-0">
                        {selectedDetails.evidence_records.map((record) => (
                          <li key={record.evidence_id} className="mb-1">
                            <a href={record.file_path} target="_blank" rel="noreferrer">{record.original_name || "Evidence file"}</a>
                            <small className="text-muted ms-2">by {record.uploader_name || "User"}</small>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted small mb-0">No evidence uploaded yet.</p>
                    )}
                  </div>

                  <div className="mt-3">
                    <label className="form-label">Upload More Evidence</label>
                    <input ref={fileRef} type="file" multiple onChange={handleFileChange} className="form-control" />
                    {attachments.length > 0 && (
                      <div className="d-flex gap-2 flex-wrap mt-2">
                        {attachments.map((f, i) => (
                          <span key={`${f.name}-${i}`} className="badge bg-light text-dark border">{f.name}</span>
                        ))}
                      </div>
                    )}
                    <button
                      className="btn btn-sm btn-primary mt-2"
                      onClick={uploadMoreEvidence}
                      disabled={uploadingEvidence || attachments.length === 0}
                    >
                      {uploadingEvidence ? "Uploading..." : "Upload Evidence"}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="card p-4 text-center text-muted">
              <p>Select a dispute from the left to view details.</p>
            </div>
          )}
        </div>
      </div>

      {/* New Dispute Modal (simple inline modal) */}
      {showNewModal && (
        <div
          className="dispute-modal-backdrop"
          onClick={() => { setShowNewModal(false); setAttachments([]); }}
        >
          <div
            className="dispute-modal-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dispute-modal-header">
              <div>
                <span className="dispute-modal-badge">New</span>
                <h5 className="dispute-modal-title">Create New Dispute</h5>
                <p className="dispute-modal-subtitle">Provide clear details so support can resolve it faster.</p>
              </div>
              <button
                type="button"
                className="dispute-modal-close"
                aria-label="Close"
                onClick={() => { setShowNewModal(false); setAttachments([]); }}
              >
                ×
              </button>
            </div>

            <div className="dispute-modal-body">
              <div className="dispute-field">
                <label className="form-label">Project ID</label>
                <input className="form-control" value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)} />
              </div>

              <div className="dispute-field">
                <label className="form-label">Reason</label>
                <input className="form-control" value={newReason} onChange={(e) => setNewReason(e.target.value)} />
              </div>

              <div className="dispute-field">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={4} value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
              </div>

              <div className="dispute-field">
                <label className="form-label">Attachments</label>
                <input ref={fileRef} type="file" multiple onChange={handleFileChange} className="form-control" />
                <div className="dispute-upload-list mt-2">
                  {attachments.map((f, i) => (
                    <div key={i} className="dispute-upload-chip">
                      <small className="d-block text-truncate">{f.name}</small>
                      <small className="text-muted d-block">{(f.size / 1024).toFixed(0)} KB</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="dispute-modal-footer">
              <button className="btn btn-outline-secondary" onClick={() => { setShowNewModal(false); setAttachments([]); }}>Cancel</button>
              <button className="btn btn-primary" onClick={submitNewDispute} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Dispute"}
              </button>
            </div>
          </div>
        </div>
      )}

      {apiError && <div className="alert alert-danger mt-3">{apiError}</div>}
    </div>
  );
}
