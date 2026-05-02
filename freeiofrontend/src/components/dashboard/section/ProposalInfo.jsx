import React, { useState, useEffect } from "react";
import { 
  fetchAllUsers, 
  banUser, 
  unbanUser, 
  verifyUserKYC 
} from "@/services/adminUserManagementApi";

export default function UserManagementView() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;
  const [selectedUser, setSelectedUser] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch users from API
  useEffect(() => {
    loadUsers();
  }, [page, query]);

  async function loadUsers() {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchAllUsers({
        search: query,
        page,
        limit: pageSize
      });
      
      setUsers(result.users || []);
      setTotal(result.pagination?.total || 0);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      console.error("Error loading users:", err);
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  function openConfirm(actionType, user) {
    setConfirmAction({ type: actionType, user });
    setShowConfirm(true);
  }

  async function performConfirm() {
    if (!confirmAction) return;
    const { type, user } = confirmAction;
    
    try {
      setActionLoading(true);
      setError(null);

      if (type === "ban") {
        await banUser(user.user_id, "Banned by admin");
      } else if (type === "unban") {
        await unbanUser(user.user_id);
      } else if (type === "verify") {
        await verifyUserKYC(user.user_id, "Verified by admin");
      }

      // Reload users after action
      await loadUsers();
      
      setShowConfirm(false);
      setConfirmAction(null);
    } catch (err) {
      console.error(`Error performing ${type}:`, err);
      setError(err.message || `Failed to ${type} user`);
    } finally {
      setActionLoading(false);
    }
  }

  function closeModal() {
    setShowConfirm(false);
    setConfirmAction(null);
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-4 gap-3">
          <div>
            <h1 className="h4 mb-1">User Management</h1>
            <p className="text-muted mb-0">View users, ban/unban, and manage KYC status.</p>
          </div>

          <div className="d-flex w-100 w-md-auto gap-2">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email"
              className="form-control"
              style={{ minWidth: 220 }}
            />
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
          </div>
        )}

        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ minWidth: 200 }}>Name</th>
                    <th style={{ minWidth: 220 }}>Email</th>
                    <th style={{ width: 120 }}>Role</th>
                    <th style={{ width: 140 }}>KYC</th>
                    <th style={{ width: 100 }}>Status</th>
                    <th style={{ minWidth: 200 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 text-muted">Loading users...</p>
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => {
                      const isBanned = u.account_status === 'banned';
                      const kycStatus = u.kyc_status || 'Not Submitted';
                      const displayName = u.user_name || 'Unknown';
                      const joinedDate = u.created_date ? new Date(u.created_date).toLocaleDateString() : 'N/A';
                      
                      return (
                        <tr key={u.user_id}>
                          <td>
                            <div className="fw-semibold">{displayName}</div>
                            <div className="text-muted small">Joined: {joinedDate}</div>
                          </td>
                          <td className="text-break">{u.user_email}</td>
                          <td className="text-capitalize">{u.user_type || 'User'}</td>
                          <td>
                            {kycStatus === "verified" ? (
                              <span className="badge bg-success text-capitalize">{kycStatus}</span>
                            ) : kycStatus === "pending" || kycStatus === "under_review" ? (
                              <span className="badge bg-warning text-dark text-capitalize">{kycStatus}</span>
                            ) : kycStatus === "rejected" ? (
                              <span className="badge bg-danger text-capitalize">{kycStatus}</span>
                            ) : (
                              <span className="badge bg-secondary">{kycStatus}</span>
                            )}
                          </td>
                          <td>
                            {isBanned ? (
                              <span className="text-danger small fw-medium">Banned</span>
                            ) : (
                              <span className="text-success small fw-medium">Active</span>
                            )}
                          </td>
                          <td>
                            <div className="d-flex flex-wrap gap-2">
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setSelectedUser(u)}
                                aria-label={`View ${displayName}`}
                              >
                                View
                              </button>

                              {isBanned ? (
                                <button
                                  className="btn btn-sm btn-outline-success"
                                  onClick={() => openConfirm("unban", u)}
                                  disabled={actionLoading}
                                >
                                  Unban
                                </button>
                              ) : (
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => openConfirm("ban", u)}
                                  disabled={actionLoading}
                                >
                                  Ban
                                </button>
                              )}

                              {u.user_type === 'freelancer' && kycStatus !== "verified" && (
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => openConfirm("verify", u)}
                                  disabled={actionLoading}
                                >
                                  Verify KYC
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card-footer bg-white d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
            <div className="text-muted small">
              {total === 0
                ? "Showing 0 of 0"
                : `Showing ${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, total)} of ${total}`}
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
                className="btn btn-sm btn-outline-secondary"
              >
                Prev
              </button>

              <div className="small">Page {page} / {totalPages}</div>

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || loading}
                className="btn btn-sm btn-outline-secondary"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Slide-over panel for viewing user details (right) */}
      {selectedUser && (
        <>
          <div
            className="position-fixed top-0 start-0 w-100 h-100"
            style={{ background: "rgba(0,0,0,0.35)", zIndex: 1050 }}
            onClick={() => setSelectedUser(null)}
          />
          <div
            className="position-fixed top-0 end-0 h-100 bg-white shadow"
            style={{ width: 360, zIndex: 1060, overflowY: "auto" }}
            aria-modal="true"
            role="dialog"
          >
            <div className="p-4">
              <div className="d-flex align-items-start justify-content-between">
                <div>
                  <h5 className="mb-0">{selectedUser.user_name || 'Unknown'}</h5>
                  <div className="text-muted small">{selectedUser.user_email}</div>
                </div>
                <button className="btn btn-sm btn-close" onClick={() => setSelectedUser(null)} aria-label="Close"></button>
              </div>

              <div className="mt-4 small">
                <div className="mb-2"><strong>Role:</strong> <span className="text-capitalize">{selectedUser.user_type || 'User'}</span></div>
                <div className="mb-2"><strong>KYC status:</strong> <span className="text-capitalize">{selectedUser.kyc_status || 'Not Submitted'}</span></div>
                <div className="mb-2"><strong>Account Status:</strong> <span className="text-capitalize">{selectedUser.account_status || 'Active'}</span></div>
                <div className="mb-2"><strong>Joined:</strong> {selectedUser.created_date ? new Date(selectedUser.created_date).toLocaleDateString() : 'N/A'}</div>
                {selectedUser.banned_reason && (
                  <div className="mb-2"><strong>Ban Reason:</strong> {selectedUser.banned_reason}</div>
                )}
              </div>

              <div className="mt-4 d-flex flex-wrap gap-2">
                {selectedUser.account_status === 'banned' ? (
                  <button
                    onClick={() => {
                      openConfirm("unban", selectedUser);
                      setSelectedUser(null);
                    }}
                    className="btn btn-sm btn-outline-success"
                    disabled={actionLoading}
                  >
                    Unban
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      openConfirm("ban", selectedUser);
                      setSelectedUser(null);
                    }}
                    className="btn btn-sm btn-outline-danger"
                    disabled={actionLoading}
                  >
                    Ban
                  </button>
                )}

                {selectedUser.user_type === 'freelancer' && selectedUser.kyc_status !== "verified" && (
                  <button
                    onClick={() => {
                      openConfirm("verify", selectedUser);
                      setSelectedUser(null);
                    }}
                    className="btn btn-sm btn-outline-primary"
                    disabled={actionLoading}
                  >
                    Verify KYC
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Confirm modal (Bootstrap markup, React controlled) */}
      {showConfirm && confirmAction && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.45)", zIndex: 2000 }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-capitalize">
                  {confirmAction.type === "ban" && "Confirm Ban"}
                  {confirmAction.type === "unban" && "Confirm Unban"}
                  {confirmAction.type === "verify" && "Confirm KYC Verification"}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal} aria-label="Close" disabled={actionLoading}></button>
              </div>

              <div className="modal-body">
                <p className="small text-muted mb-0">
                  Are you sure you want to <strong>{confirmAction.type}</strong>{" "}
                  <span className="fw-semibold">{confirmAction.user.user_name || 'this user'}</span> ({confirmAction.user.user_email})?
                </p>
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={closeModal} disabled={actionLoading}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={performConfirm}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                      Processing...
                    </>
                  ) : (
                    <>Yes, {confirmAction.type}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
