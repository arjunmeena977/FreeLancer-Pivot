import { useEffect, useMemo, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

function toCurrency(value) {
  return `$${Number(value || 0).toLocaleString()}`;
}

function displayStatus(value) {
  return String(value || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString();
}

export default function SuperAdminDashboard() {
  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [posts, setPosts] = useState([]);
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

        const [usersRes, ticketsRes, transactionsRes, postsRes] = await Promise.all([
          fetch(`${API.BaseUrl}/accounts`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/support/tickets`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/finance/transactions`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          fetch(`${API.BaseUrl}/admin/content/blog-posts`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const usersData = await usersRes.json();
        const ticketsData = await ticketsRes.json();
        const transactionsData = await transactionsRes.json();
        const postsData = await postsRes.json();

        if (!usersRes.ok) {
          throw new Error(usersData.error || usersData.message || "Failed to load users.");
        }
        if (!ticketsRes.ok) {
          throw new Error(ticketsData.error || ticketsData.message || "Failed to load tickets.");
        }
        if (!transactionsRes.ok) {
          throw new Error(transactionsData.error || transactionsData.message || "Failed to load transactions.");
        }
        if (!postsRes.ok) {
          throw new Error(postsData.error || postsData.message || "Failed to load blog posts.");
        }

        if (isMounted) {
          setUsers(Array.isArray(usersData) ? usersData : []);
          setTickets(Array.isArray(ticketsData.tickets) ? ticketsData.tickets : []);
          setTransactions(Array.isArray(transactionsData.transactions) ? transactionsData.transactions : []);
          setPosts(Array.isArray(postsData.posts) ? postsData.posts : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load super admin dashboard.");
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const activeTickets = tickets.filter((item) => item.status === "open" || item.status === "in_progress").length;

    const totalRevenue = transactions
      .filter((item) => item.status === "completed" && (item.type === "credit" || item.type === "release"))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const publishedPosts = posts.filter((item) => item.status === "Published").length;

    return {
      totalUsers: users.length,
      activeTickets,
      totalRevenue,
      publishedPosts,
    };
  }, [users, tickets, transactions, posts]);

  const recentActivities = useMemo(() => {
    const ticketActivities = tickets.slice(0, 4).map((item) => ({
      id: `ticket-${item.id}`,
      activity: `Support ticket: ${item.subject || "N/A"}`,
      user: item.customer || "N/A",
      timestamp: item.createdAt,
      status: item.status,
    }));

    const transactionActivities = transactions.slice(0, 4).map((item) => ({
      id: `transaction-${item.id}`,
      activity: `Transaction ${displayStatus(item.type)}`,
      user: item.user || "N/A",
      timestamp: item.date,
      status: item.status,
    }));

    return [...ticketActivities, ...transactionActivities]
      .sort((a, b) => {
        const aTime = new Date(a.timestamp).getTime() || 0;
        const bTime = new Date(b.timestamp).getTime() || 0;
        return bTime - aTime;
      })
      .slice(0, 8);
  }, [tickets, transactions]);

  return (
    <AdminDashboardLayout adminRole="super_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Super Admin Dashboard</h2>
              <p className="text">System overview and management</p>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Total Users</div>
                <div className="title">{stats.totalUsers.toLocaleString()}</div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-user"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Open Tickets</div>
                <div className="title">{stats.activeTickets.toLocaleString()}</div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-contract"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Total Revenue</div>
                <div className="title">{toCurrency(stats.totalRevenue)}</div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-dollar"></i>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Published Posts</div>
                <div className="title">{stats.publishedPosts.toLocaleString()}</div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-tick"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="row mt30">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="navtab-style1">
                <h4 className="title fz17 mb25">Recent Activities</h4>

                {apiError && <div className="text-danger mb10">{apiError}</div>}

                <div className="table-responsive">
                  <table className="table table-borderless">
                    <thead>
                      <tr>
                        <th>Activity</th>
                        <th>User</th>
                        <th>Timestamp</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivities.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center text-muted">
                            No recent activities found.
                          </td>
                        </tr>
                      ) : (
                        recentActivities.map((row) => (
                          <tr key={row.id}>
                            <td>{row.activity}</td>
                            <td>{row.user}</td>
                            <td>{formatDate(row.timestamp)}</td>
                            <td>
                              <span
                                className={`badge ${
                                  row.status === "completed" || row.status === "resolved"
                                    ? "bg-success"
                                    : row.status === "failed"
                                      ? "bg-danger"
                                      : "bg-warning"
                                }`}
                              >
                                {displayStatus(row.status)}
                              </span>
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
      </div>
    </AdminDashboardLayout>
  );
}
