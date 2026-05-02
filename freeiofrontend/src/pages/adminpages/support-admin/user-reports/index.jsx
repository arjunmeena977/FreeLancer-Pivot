import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

const statusOptions = ["all", "new", "under_review", "resolved"];
const statusClassMap = {
  new: "bg-danger",
  under_review: "bg-warning",
  resolved: "bg-success",
};

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

function displayStatus(status) {
  return String(status || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function SupportUserReports() {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [apiError, setApiError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadReports = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load user reports.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/support/user-reports`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load user reports");
        }

        if (isMounted) {
          setReports(Array.isArray(data.reports) ? data.reports : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load user reports.");
        }
      }
    };

    loadReports();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredReports = useMemo(() => {
    if (statusFilter === "all") return reports;
    return reports.filter((item) => item.status === statusFilter);
  }, [reports, statusFilter]);

  const totals = useMemo(() => {
    const newReports = reports.filter((item) => item.status === "new").length;
    const underReview = reports.filter((item) => item.status === "under_review").length;
    const resolved = reports.filter((item) => item.status === "resolved").length;

    return {
      total: reports.length,
      newReports,
      underReview,
      resolved,
    };
  }, [reports]);

  const updateReport = async (reportId, status, actionTaken) => {
    try {
      setUpdatingId(reportId);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/support/user-reports/${reportId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ status, actionTaken }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update report.");
      }

      setReports((prev) =>
        prev.map((item) =>
          item.id === reportId
            ? {
                ...item,
                status,
                actionTaken: actionTaken || item.actionTaken || "",
              }
            : item
        )
      );
    } catch (error) {
      setApiError(error.message || "Failed to update report.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminDashboardLayout adminRole="support_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="modern-card p30">
              <h2 className="mb-1">User Reports</h2>
              <p className="text-muted">Review, investigate, and take action on reported users</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb40">
          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Total Reports</div>
                <div className="stat-value">{totals.total}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-user-shield"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">New Reports</div>
                <div className="stat-value">{totals.newReports}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-user-slash"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Under Review</div>
                <div className="stat-value">{totals.underReview}</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-search"></i>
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
                <i className="fas fa-check"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Recent Reports</h4>
                <select
                  className="form-select form-select-sm w-auto"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status === "all" ? "All Status" : displayStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-responsive">
                {apiError && <div className="text-danger mb10">{apiError}</div>}
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Report ID</th>
                      <th>Reported User</th>
                      <th>Reported By</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Reported On</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-muted">
                          No reports found.
                        </td>
                      </tr>
                    ) : (
                      filteredReports.map((item) => (
                        <tr key={item.id}>
                          <td>{String(item.id).slice(0, 8)}</td>
                          <td>{item.reportedUser || "N/A"}</td>
                          <td>{item.reportedBy || "N/A"}</td>
                          <td>{item.reason || "N/A"}</td>
                          <td>
                            <span className={`badge ${statusClassMap[item.status] || "bg-light"}`}>
                              {displayStatus(item.status)}
                            </span>
                          </td>
                          <td>{formatDate(item.reportedOn)}</td>
                          <td>
                            {item.status === "resolved" ? (
                              <span className="text-muted">Resolved</span>
                            ) : (
                              <div className="d-flex gap-2">
                                {item.status === "new" && (
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => updateReport(item.id, "under_review", item.actionTaken || "Under review")}
                                    disabled={updatingId === item.id}
                                  >
                                    Review
                                  </button>
                                )}
                                <button
                                  className="btn btn-sm btn-success"
                                  onClick={() => updateReport(item.id, "resolved", "Resolved by support admin")}
                                  disabled={updatingId === item.id}
                                >
                                  {updatingId === item.id ? "Updating..." : "Resolve"}
                                </button>
                              </div>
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
    </AdminDashboardLayout>
  );
}
