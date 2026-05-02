import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

const statusOptions = ["all", "open", "in_progress", "resolved", "closed"];
const priorityClassMap = {
  high: "bg-danger",
  medium: "bg-warning",
  low: "bg-secondary",
};
const statusClassMap = {
  open: "bg-info",
  in_progress: "bg-warning",
  resolved: "bg-success",
  closed: "bg-secondary",
};

function displayStatus(status) {
  return String(status || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

export default function SupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [apiError, setApiError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadTickets = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load tickets.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/support/tickets`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load tickets");
        }

        if (isMounted) {
          setTickets(Array.isArray(data.tickets) ? data.tickets : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load tickets.");
        }
      }
    };

    loadTickets();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTickets = useMemo(() => {
    if (statusFilter === "all") return tickets;
    return tickets.filter((item) => item.status === statusFilter);
  }, [tickets, statusFilter]);

  const totals = useMemo(() => {
    const open = tickets.filter((item) => item.status === "open").length;
    const inProgress = tickets.filter((item) => item.status === "in_progress").length;
    const resolved = tickets.filter((item) => item.status === "resolved").length;
    const closed = tickets.filter((item) => item.status === "closed").length;

    return {
      total: tickets.length,
      open,
      inProgress,
      resolved,
      closed,
    };
  }, [tickets]);

  const updateTicketStatus = async (ticketId, status) => {
    try {
      setUpdatingId(ticketId);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/support/tickets/${ticketId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to update ticket.");
      }

      setTickets((prev) =>
        prev.map((item) => (item.id === ticketId ? { ...item, status } : item))
      );
    } catch (error) {
      setApiError(error.message || "Failed to update ticket.");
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
              <h2 className="mb-1">Support Tickets</h2>
              <p className="text-muted">Manage and respond to customer support tickets</p>
            </div>
          </div>
        </div>

        <div className="row g-4 mb40">
          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Open Tickets</div>
                <div className="stat-value">{totals.open}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="fas fa-ticket-alt"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">In Progress</div>
                <div className="stat-value">{totals.inProgress}</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="fas fa-spinner"></i>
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
                <i className="fas fa-check-circle"></i>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Closed</div>
                <div className="stat-value">{totals.closed}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="fas fa-lock"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <div className="d-flex justify-content-between align-items-center mb20">
                <h4 className="mb-0">Recent Tickets</h4>

                <div className="d-flex gap-2">
                  <select
                    className="form-select form-select-sm"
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
              </div>

              <div className="table-responsive">
                {apiError && <div className="text-danger mb10">{apiError}</div>}
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Customer</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Assigned</th>
                      <th>Created</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center text-muted">
                          No tickets found.
                        </td>
                      </tr>
                    ) : (
                      filteredTickets.map((item) => (
                        <tr key={item.id}>
                          <td>{String(item.id).slice(0, 8)}</td>
                          <td>{item.subject || "N/A"}</td>
                          <td>{item.customer || "N/A"}</td>
                          <td>
                            <span className={`badge ${priorityClassMap[item.priority] || "bg-secondary"}`}>
                              {displayStatus(item.priority)}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${statusClassMap[item.status] || "bg-light"}`}>
                              {displayStatus(item.status)}
                            </span>
                          </td>
                          <td>{item.assigned || "Unassigned"}</td>
                          <td>{formatDate(item.createdAt)}</td>
                          <td>
                            {item.status === "resolved" || item.status === "closed" ? (
                              <span className="text-muted">Closed</span>
                            ) : (
                              <div className="d-flex gap-2">
                                {item.status === "open" && (
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => updateTicketStatus(item.id, "in_progress")}
                                    disabled={updatingId === item.id}
                                  >
                                    Start
                                  </button>
                                )}
                                <button
                                  className="btn btn-sm btn-success"
                                  onClick={() => updateTicketStatus(item.id, "resolved")}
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
