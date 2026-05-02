import { useState, useEffect } from "react";
import {
  getProjectOverview,
  getSpendingOverview,
  getSpendingTrend,
  getSpendingByCategory,
  getMilestoneOverview,
  getMilestonesByProject,
  getFreelancerPerformance,
} from "@/services/clientApi";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function ClientAnalyticsDashboard() {
  const [projectData, setProjectData] = useState(null);
  const [spendingData, setSpendingData] = useState(null);
  const [spendingTrend, setSpendingTrend] = useState([]);
  const [categorySpending, setCategorySpending] = useState([]);
  const [milestoneData, setMilestoneData] = useState(null);
  const [milestoneProjects, setMilestoneProjects] = useState([]);
  const [freelancerData, setFreelancerData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllAnalytics();
  }, []);

  const fetchAllAnalytics = async () => {
    setLoading(true);
    try {
      const [proj, spend, trend, cats, miles, mileProj, freelancers] =
        await Promise.allSettled([
          getProjectOverview(),
          getSpendingOverview(),
          getSpendingTrend(12),
          getSpendingByCategory(),
          getMilestoneOverview(),
          getMilestonesByProject(),
          getFreelancerPerformance(),
        ]);
      if (proj.status === "fulfilled") setProjectData(proj.value);
      if (spend.status === "fulfilled") setSpendingData(spend.value);
      if (trend.status === "fulfilled") setSpendingTrend(trend.value);
      if (cats.status === "fulfilled") setCategorySpending(cats.value);
      if (miles.status === "fulfilled") setMilestoneData(miles.value);
      if (mileProj.status === "fulfilled") setMilestoneProjects(mileProj.value);
      if (freelancers.status === "fulfilled") setFreelancerData(freelancers.value);
    } catch (err) {
      console.error("Client analytics fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Computed project values
  const totalProjects = Number(projectData?.total_projects || 0);
  const hiredProjects = Number(projectData?.hired_projects || 0);
  const openProjects = Number(projectData?.open_projects || 0);
  const inProgressProjects = Number(projectData?.in_progress_projects || 0);
  const completedProjects = Number(projectData?.completed_projects || 0);
  const recentProjects = Number(projectData?.projects_last_30_days || 0);

  // Spending values
  const totalSpent = Number(spendingData?.total_spent || 0);
  const inProgressBudget = Number(spendingData?.in_progress_budget || 0);
  const avgProjectCost = Number(spendingData?.avg_project_cost || 0);

  // Milestone values
  const totalMilestones = Number(milestoneData?.total_milestones || 0);
  const pendingMilestones = Number(milestoneData?.pending || 0);
  const inProgressMilestones = Number(milestoneData?.in_progress || 0);
  const completedMilestones = Number(milestoneData?.completed || 0);
  const approvedMilestones = Number(milestoneData?.approved || 0);
  const disputedMilestones = Number(milestoneData?.disputed || 0);
  const totalMilestoneAmount = Number(milestoneData?.total_amount || 0);
  const approvedAmount = Number(milestoneData?.approved_amount || 0);

  // Chart: Spending trend (Line)
  const spendingTrendChart = {
    labels: Array.isArray(spendingTrend) ? spendingTrend.map((s) => s.month) : [],
    datasets: [
      {
        label: "Spending ($)",
        data: Array.isArray(spendingTrend)
          ? spendingTrend.map((s) => Number(s.total_budget || 0))
          : [],
        borderColor: "#1565C0",
        backgroundColor: "rgba(21,101,192,0.12)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Chart: Category spending (Bar)
  const catColors = [
    "#1565C0", "#5bbb7b", "#f39c12", "#e74c3c", "#9b59b6",
    "#1abc9c", "#e67e22", "#3498db",
  ];
  const categoryChart = {
    labels: Array.isArray(categorySpending)
      ? categorySpending.map((c) => c.category || "Other")
      : [],
    datasets: [
      {
        label: "Spent ($)",
        data: Array.isArray(categorySpending)
          ? categorySpending.map((c) => Number(c.total_spent || 0))
          : [],
        backgroundColor: Array.isArray(categorySpending)
          ? categorySpending.map((_, i) => catColors[i % catColors.length])
          : [],
        borderRadius: 6,
      },
    ],
  };

  // Chart: Milestone status (Doughnut)
  const milestoneChart = {
    labels: ["Pending", "In Progress", "Completed", "Approved", "Disputed"],
    datasets: [
      {
        data: [
          pendingMilestones,
          inProgressMilestones,
          completedMilestones,
          approvedMilestones,
          disputedMilestones,
        ],
        backgroundColor: ["#f39c12", "#3498db", "#5bbb7b", "#1565C0", "#e74c3c"],
        borderWidth: 2,
        hoverBorderWidth: 3,
      },
    ],
  };

  // Chart: Project status (Doughnut)
  const projectStatusChart = {
    labels: ["Open", "In Progress", "Completed", "Cancelled"],
    datasets: [
      {
        data: [
          openProjects,
          inProgressProjects,
          completedProjects,
          Number(projectData?.cancelled_projects || 0),
        ],
        backgroundColor: ["#f39c12", "#3498db", "#5bbb7b", "#e74c3c"],
        borderWidth: 2,
        hoverBorderWidth: 3,
      },
    ],
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-thm" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading analytics...</p>
      </div>
    );
  }

  return (
    <>
      {/* ===== ROW 1: Project Overview Cards ===== */}
      <div className="row mb30">
        <div className="col-sm-6 col-xxl-3">
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">Total Projects</div>
              <div className="title">{totalProjects}</div>
              <div className="text fz14">
                <span className="text-thm">{recentProjects}</span> last 30 days
              </div>
            </div>
            <div className="icon text-center">
              <i className="flaticon-document" />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xxl-3">
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">Hired / Active</div>
              <div className="title text-primary">{hiredProjects}</div>
              <div className="text fz14">
                <span className="text-thm">{inProgressProjects}</span> In Progress
              </div>
            </div>
            <div className="icon text-center">
              <i className="flaticon-rocket" />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xxl-3">
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">Completed</div>
              <div className="title text-success">{completedProjects}</div>
              <div className="text fz14">
                Open: <span className="text-thm">{openProjects}</span>
              </div>
            </div>
            <div className="icon text-center">
              <i className="flaticon-like" />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xxl-3">
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">Total Spent</div>
              <div className="title">${totalSpent.toLocaleString()}</div>
              <div className="text fz14">
                Avg: <span className="text-thm">${avgProjectCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
            <div className="icon text-center">
              <i className="flaticon-dollar" />
            </div>
          </div>
        </div>
      </div>

      {/* ===== ROW 2: Project Status + Spending Trend ===== */}
      <div className="row mb30">
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Project Status</h5>
            </div>
            <div style={{ maxWidth: 260, margin: "0 auto" }}>
              <Doughnut
                data={projectStatusChart}
                options={{
                  cutout: "65%",
                  plugins: { legend: { display: true, position: "bottom" } },
                }}
              />
            </div>
            <div className="mt20 text-center">
              <span className="badge bg-warning text-dark me-2">Open: {openProjects}</span>
              <span className="badge bg-primary me-2">Active: {inProgressProjects}</span>
              <span className="badge bg-success">Done: {completedProjects}</span>
            </div>
          </div>
        </div>
        <div className="col-xl-8">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title mb-0">Spending Trend (Monthly)</h5>
            </div>
            {spendingTrend.length > 0 ? (
              <Line
                data={spendingTrendChart}
                options={{
                  responsive: true,
                  scales: { y: { beginAtZero: true } },
                  plugins: { legend: { display: false } },
                }}
              />
            ) : (
              <div className="text-center text-muted py-4">
                No spending data yet. Complete projects to see trends.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== ROW 3: Spending by Category ===== */}
      <div className="row mb30">
        <div className="col-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Spending by Category</h5>
            </div>
            {categorySpending.length > 0 ? (
              <Bar
                data={categoryChart}
                options={{
                  responsive: true,
                  scales: { y: { beginAtZero: true } },
                  plugins: {
                    legend: { display: false },
                  },
                }}
              />
            ) : (
              <div className="text-center text-muted py-4">
                No category spending data yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== ROW 4: Milestone Status Tracker ===== */}
      <div className="row mb30">
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Milestone Status</h5>
            </div>
            {totalMilestones > 0 ? (
              <>
                <div style={{ maxWidth: 260, margin: "0 auto" }}>
                  <Doughnut
                    data={milestoneChart}
                    options={{
                      cutout: "65%",
                      plugins: { legend: { display: true, position: "bottom" } },
                    }}
                  />
                </div>
                <div className="mt20">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Total Amount</span>
                    <strong>${totalMilestoneAmount.toLocaleString()}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Approved Amount</span>
                    <strong className="text-success">${approvedAmount.toLocaleString()}</strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center text-muted py-4">
                No milestones created yet.
              </div>
            )}
          </div>
        </div>
        <div className="col-xl-8">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Milestones by Project</h5>
            </div>
            {milestoneProjects.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Budget</th>
                      <th>Approved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {milestoneProjects.map((mp) => {
                      const total = Number(mp.total_milestones || 0);
                      const done = Number(mp.completed_milestones || 0);
                      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                      return (
                        <tr key={mp.project_id}>
                          <td>
                            <strong>{mp.project_title}</strong>
                          </td>
                          <td>
                            <span
                              className={`badge bg-${
                                mp.project_status === "completed"
                                  ? "success"
                                  : mp.project_status === "in_progress"
                                  ? "primary"
                                  : "secondary"
                              }`}
                            >
                              {mp.project_status}
                            </span>
                          </td>
                          <td style={{ minWidth: 150 }}>
                            <div className="progress" style={{ height: 8 }}>
                              <div
                                className="progress-bar bg-success"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <small className="text-muted">
                              {done}/{total} ({pct}%)
                            </small>
                          </td>
                          <td>${Number(mp.total_amount || 0).toLocaleString()}</td>
                          <td className="text-success">
                            ${Number(mp.approved_amount || 0).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center text-muted py-4">
                No milestone data for active projects.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== ROW 5: Freelancer Performance Ratings ===== */}
      <div className="row mb30">
        <div className="col-12">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Freelancer Performance Ratings</h5>
            </div>
            {freelancerData.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Freelancer</th>
                      <th>Projects</th>
                      <th>Rating</th>
                      <th>Communication</th>
                      <th>Quality</th>
                      <th>Professionalism</th>
                      <th>On-Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {freelancerData.map((f) => {
                      const totalP = Number(f.projects_completed || 0);
                      const completedP = Number(f.completed_count || 0);
                      const onTimeP = Number(f.on_time_count || 0);
                      const onTimePct = completedP > 0 ? Math.round((onTimeP / completedP) * 100) : 0;
                      const avgRating = Number(f.avg_rating || 0).toFixed(1);

                      return (
                        <tr key={f.freelancer_id}>
                          <td>
                            <div className="d-flex align-items-center">
                              <img
                                src={
                                  f.profile_picture ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    f.freelancer_name || "User"
                                  )}&size=36&background=1565C0&color=fff`
                                }
                                alt=""
                                className="rounded-circle me-2"
                                style={{ width: 36, height: 36, objectFit: "cover" }}
                              />
                              <div>
                                <strong>{f.freelancer_name}</strong>
                                {f.freelancer_title && (
                                  <div className="text-muted fz13">{f.freelancer_title}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="text-success">{completedP}</span>
                            {Number(f.active_count || 0) > 0 && (
                              <span className="text-muted"> + {f.active_count} active</span>
                            )}
                          </td>
                          <td>
                            <span style={{ color: "#f39c12" }}>
                              {"★".repeat(Math.round(Number(avgRating)))}
                            </span>{" "}
                            {avgRating > 0 ? avgRating : "N/A"}
                          </td>
                          <td>{Number(f.avg_communication || 0) > 0 ? Number(f.avg_communication).toFixed(1) : "—"}</td>
                          <td>{Number(f.avg_quality || 0) > 0 ? Number(f.avg_quality).toFixed(1) : "—"}</td>
                          <td>{Number(f.avg_professionalism || 0) > 0 ? Number(f.avg_professionalism).toFixed(1) : "—"}</td>
                          <td>
                            {completedP > 0 ? (
                              <>
                                <div className="progress" style={{ height: 8, minWidth: 60 }}>
                                  <div
                                    className={`progress-bar ${
                                      onTimePct >= 80 ? "bg-success" : onTimePct >= 50 ? "bg-warning" : "bg-danger"
                                    }`}
                                    style={{ width: `${onTimePct}%` }}
                                  />
                                </div>
                                <small>{onTimePct}%</small>
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center text-muted py-4">
                No freelancer performance data yet. Hire freelancers to see ratings.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
