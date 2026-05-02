import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

const statusClassMap = {
  open: "bg-info",
  in_progress: "bg-warning",
  resolved: "bg-success",
  closed: "bg-secondary",
};

const priorityClassMap = {
  high: "bg-danger",
  medium: "bg-warning",
  low: "bg-secondary",
};

function displayStatus(status) {
  return String(status || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function SupportAdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load dashboard data.");
          return;
        }

        const [ticketsRes] = await Promise.all([
          fetch(`${API.BaseUrl}/admin/support/tickets`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const ticketsData = await ticketsRes.json();
        if (!ticketsRes.ok) {
          throw new Error(ticketsData.error || ticketsData.message || "Failed to load support dashboard.");
        }

        if (isMounted) {
          setTickets(Array.isArray(ticketsData.tickets) ? ticketsData.tickets : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load support dashboard.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const openTickets = tickets.filter((item) => item.status === "open" || item.status === "in_progress").length;
    const resolvedTotal = tickets.filter((item) => item.status === "resolved").length;
    const closedTotal = tickets.filter((item) => item.status === "closed").length;

    const satisfactionBase = tickets.length > 0 ? ((resolvedTotal + closedTotal) / tickets.length) * 100 : 0;

    return {
      openTickets,
      resolvedTotal,
      closedTotal,
      satisfaction: `${satisfactionBase.toFixed(1)}%`,
    };
  }, [tickets]);

  const recentTickets = useMemo(() => tickets.slice(0, 6), [tickets]);

  return (
    <AdminDashboardLayout adminRole="support_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area modern-card">
              <h2 className="mb-1">Support Dashboard</h2>
              <p className="text-muted">Customer support and ticket management overview</p>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Open Tickets</div>
                <div className="stat-value">{stats.openTickets}</div>
              </div>
              <div className="stat-icon bg-danger">
                <i className="flaticon-file"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Resolved</div>
                <div className="stat-value">{stats.resolvedTotal}</div>
              </div>
              <div className="stat-icon bg-success">
                <i className="flaticon-tick"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Closed</div>
                <div className="stat-value">{stats.closedTotal}</div>
              </div>
              <div className="stat-icon bg-primary">
                <i className="flaticon-calendar"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="stat-card">
              <div>
                <div className="stat-title">Resolution Ratio</div>
                <div className="stat-value">{stats.satisfaction}</div>
              </div>
              <div className="stat-icon bg-warning">
                <i className="flaticon-file"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row mt40">
          <div className="col-xl-12">
            <div className="modern-card p30">
              <h4 className="mb20">Recent Support Tickets</h4>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <div className="table-responsive">
                <table className="table modern-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Customer</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Assigned To</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTickets.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center text-muted">
                          No support tickets found.
                        </td>
                      </tr>
                    ) : (
                      recentTickets.map((item) => (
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
