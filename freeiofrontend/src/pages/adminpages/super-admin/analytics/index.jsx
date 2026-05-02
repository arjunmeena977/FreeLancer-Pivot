import { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";
import {
  fetchDashboardOverview,
  fetchRevenueBreakdown,
  fetchSubscriptionDetails,
  fetchTopCategories,
  fetchUsersByCountry,
  fetchDisputeMetrics,
  fetchAssessmentFreelancers,
  updateFreelancerTopTenStatus,
} from "../../../../services/adminAnalyticsApi";

function toCurrency(value) {
  return `$${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function toPercent(value) {
  return `${Number(value || 0)}%`;
}

function monthLabel(yyyymm) {
  if (!yyyymm) return "";
  const [y, m] = yyyymm.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[parseInt(m, 10) - 1]} ${y}`;
}

export default function AdminAnalyticsDashboard() {
  const [overview, setOverview] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [subscriptions, setSubscriptions] = useState(null);
  const [topCategories, setTopCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [disputes, setDisputes] = useState(null);
  const [assessmentFreelancers, setAssessmentFreelancers] = useState([]);
  const [topTenUpdatingMap, setTopTenUpdatingMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadAll = async () => {
      try {
        const [ovRes, revRes, subRes, catRes, cntRes, dspRes] = await Promise.all([
          fetchDashboardOverview(),
          fetchRevenueBreakdown(),
          fetchSubscriptionDetails(),
          fetchTopCategories(),
          fetchUsersByCountry(),
          fetchDisputeMetrics(),
        ]);

        const assessmentRes = await fetchAssessmentFreelancers({ limit: 20, offset: 0 });

        if (isMounted) {
          setOverview(ovRes);
          setRevenue(revRes);
          setSubscriptions(subRes);
          setTopCategories(Array.isArray(catRes.categories) ? catRes.categories : []);
          setCountries(Array.isArray(cntRes.countries) ? cntRes.countries : []);
          setDisputes(dspRes);
          setAssessmentFreelancers(Array.isArray(assessmentRes.freelancers) ? assessmentRes.freelancers : []);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setApiError(err.message || "Failed to load analytics data.");
          setLoading(false);
        }
      }
    };

    loadAll();
    return () => { isMounted = false; };
  }, []);

  const handleTopTenToggle = async (freelancerId, nextValue) => {
    if (!freelancerId) return;

    setTopTenUpdatingMap((prev) => ({ ...prev, [freelancerId]: true }));
    try {
      const updated = await updateFreelancerTopTenStatus(freelancerId, nextValue);
      setAssessmentFreelancers((prev) =>
        prev.map((item) =>
          item.freelancer_id === freelancerId
            ? {
                ...item,
                is_top_ten_percent: Boolean(updated.is_top_ten_percent),
                top_ten_marked_at: updated.marked_at,
              }
            : item
        )
      );
    } catch (error) {
      setApiError(error.message || "Failed to update Top 10% status.");
    } finally {
      setTopTenUpdatingMap((prev) => ({ ...prev, [freelancerId]: false }));
    }
  };

  // Revenue chart bar heights (simple CSS bars)
  const maxRevenue = useMemo(() => {
    if (!revenue?.byMonth?.length) return 1;
    return Math.max(...revenue.byMonth.map((r) => r.revenue), 1);
  }, [revenue]);

  if (loading) {
    return (
      <AdminDashboardLayout adminRole="super_admin">
        <div className="dashboard__content">
          <div className="row pb40">
            <div className="col-lg-12 text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2 text-muted">Loading analytics data...</p>
            </div>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <AdminDashboardLayout adminRole="super_admin">
      <div className="dashboard__content">
        {/* Header */}
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Analytics Dashboard</h2>
              <p className="text">Platform-wide metrics and insights</p>
            </div>
          </div>
        </div>

        {apiError && (
          <div className="row mb20">
            <div className="col-12">
              <div className="alert alert-danger">{apiError}</div>
            </div>
          </div>
        )}

        {/* ═══════════════ ROW 1: MAIN KPIs ═══════════════ */}
        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Total Users</div>
                <div className="title">{(overview?.users?.total || 0).toLocaleString()}</div>
                <p className="text mb-0 fz13">
                  <span className="text-primary">{overview?.users?.freelancers || 0}</span> Freelancers
                  {" / "}
                  <span className="text-success">{overview?.users?.employers || 0}</span> Employers
                </p>
              </div>
              <div className="icon text-center"><i className="flaticon-user"></i></div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Total Projects</div>
                <div className="title">{(overview?.projects?.total || 0).toLocaleString()}</div>
                <p className="text mb-0 fz13">
                  <span className="text-warning">{overview?.projects?.posted || 0}</span> Open
                  {" / "}
                  <span className="text-info">{overview?.projects?.in_progress || 0}</span> In Progress
                  {" / "}
                  <span className="text-success">{overview?.projects?.completed || 0}</span> Done
                </p>
              </div>
              <div className="icon text-center"><i className="flaticon-document"></i></div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Escrow Balance</div>
                <div className="title">{toCurrency(overview?.escrow?.escrow_held)}</div>
                <p className="text mb-0 fz13">
                  Pending: {toCurrency(overview?.escrow?.escrow_pending)}
                </p>
              </div>
              <div className="icon text-center"><i className="flaticon-dollar"></i></div>
            </div>
          </div>

          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Est. Commission</div>
                <div className="title">{toCurrency(overview?.escrow?.estimated_commission)}</div>
                <p className="text mb-0 fz13">
                  Revenue: {toCurrency(overview?.escrow?.total_platform_revenue)}
                </p>
              </div>
              <div className="icon text-center"><i className="flaticon-receipt"></i></div>
            </div>
          </div>
        </div>

        {/* ═══════════════ ROW 2: PROJECTS BREAKDOWN + SUBSCRIPTIONS ═══════════════ */}
        <div className="row mt30">
          {/* Projects Breakdown */}
          <div className="col-xl-6">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Projects Breakdown</h4>
              <div className="row">
                {[
                  { label: "Posted (Open)", value: overview?.projects?.posted, color: "bg-warning" },
                  { label: "In Progress", value: overview?.projects?.in_progress, color: "bg-info" },
                  { label: "Completed", value: overview?.projects?.completed, color: "bg-success" },
                  { label: "Cancelled", value: overview?.projects?.cancelled, color: "bg-secondary" },
                  { label: "Disputed", value: overview?.projects?.disputed, color: "bg-danger" },
                ].map((item) => (
                  <div className="col-6 col-md-4 mb15" key={item.label}>
                    <div className="d-flex align-items-center gap-2">
                      <span className={`badge ${item.color} rounded-pill`} style={{ width: 12, height: 12, display: "inline-block" }}></span>
                      <span className="fz14">{item.label}</span>
                    </div>
                    <div className="fw600 fz20 mt-1">{(item.value || 0).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subscriptions */}
          <div className="col-xl-6">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Subscriptions</h4>
              <div className="row">
                {[
                  { label: "Active", value: subscriptions?.stats?.active, color: "bg-success" },
                  { label: "Expired", value: subscriptions?.stats?.expired, color: "bg-secondary" },
                  { label: "Auto-Renew", value: subscriptions?.stats?.auto_renew_active, color: "bg-primary" },
                  { label: "Cancelled", value: subscriptions?.stats?.cancelled, color: "bg-danger" },
                  { label: "Suspended", value: subscriptions?.stats?.suspended, color: "bg-warning" },
                  { label: "Total", value: subscriptions?.stats?.total, color: "bg-dark" },
                ].map((item) => (
                  <div className="col-6 col-md-4 mb15" key={item.label}>
                    <div className="d-flex align-items-center gap-2">
                      <span className={`badge ${item.color} rounded-pill`} style={{ width: 12, height: 12, display: "inline-block" }}></span>
                      <span className="fz14">{item.label}</span>
                    </div>
                    <div className="fw600 fz20 mt-1">{(item.value || 0).toLocaleString()}</div>
                  </div>
                ))}
              </div>

              {/* Plan breakdown table */}
              {subscriptions?.byPlan?.length > 0 && (
                <div className="table-responsive mt15">
                  <table className="table table-sm table-borderless mb-0">
                    <thead>
                      <tr><th>Plan</th><th>Total</th><th>Active</th></tr>
                    </thead>
                    <tbody>
                      {subscriptions.byPlan.map((p) => (
                        <tr key={p.plan_type}>
                          <td className="text-capitalize">{p.plan_type}</td>
                          <td>{p.count}</td>
                          <td><span className="badge bg-success">{p.active_count}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ═══════════════ ROW 3: REVENUE BY MONTH ═══════════════ */}
        <div className="row mt10">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Revenue by Month (Last 12 Months)</h4>
              {revenue?.byMonth?.length > 0 ? (
                <div className="d-flex align-items-end gap-2" style={{ height: 220, overflowX: "auto" }}>
                  {revenue.byMonth.map((item) => {
                    const pct = Math.max((item.revenue / maxRevenue) * 100, 4);
                    return (
                      <div key={item.month} className="text-center" style={{ flex: "1 1 0", minWidth: 50 }}>
                        <div className="fz12 fw500 mb-1">{toCurrency(item.revenue)}</div>
                        <div
                          style={{
                            height: `${pct}%`,
                            background: "linear-gradient(180deg, #5bbb7b 0%, #3a9d5d 100%)",
                            borderRadius: 4,
                            minHeight: 8,
                            transition: "height 0.3s",
                          }}
                          title={`${item.transaction_count} transactions`}
                        ></div>
                        <div className="fz11 text-muted mt-1">{monthLabel(item.month)}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted">No revenue data available for the last 12 months.</p>
              )}
            </div>
          </div>
        </div>

        {/* ═══════════════ ROW 4: REVENUE BY CATEGORY + TOP CATEGORIES ═══════════════ */}
        <div className="row">
          {/* Revenue by Category */}
          <div className="col-xl-6">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Revenue by Category</h4>
              {revenue?.byCategory?.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-borderless">
                    <thead><tr><th>Category</th><th>Revenue</th><th>Projects</th></tr></thead>
                    <tbody>
                      {revenue.byCategory.map((r) => (
                        <tr key={r.category}>
                          <td>{r.category}</td>
                          <td className="fw500">{toCurrency(r.revenue)}</td>
                          <td>{r.project_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-muted">No category revenue data available.</p>}
            </div>
          </div>

          {/* Top Categories */}
          <div className="col-xl-6">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Top Categories (by Earnings & Activity)</h4>
              {topCategories.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-borderless">
                    <thead><tr><th>Category</th><th>Earnings</th><th>Projects</th><th>Bids</th></tr></thead>
                    <tbody>
                      {topCategories.map((c, idx) => (
                        <tr key={c.category}>
                          <td>
                            <span className="badge bg-light text-dark me-1">{idx + 1}</span>
                            {c.category}
                          </td>
                          <td className="fw500">{toCurrency(c.earnings)}</td>
                          <td>{c.project_count}</td>
                          <td>{c.bid_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-muted">No category data available.</p>}
            </div>
          </div>
        </div>

        {/* ═══════════════ ROW 5: COUNTRY DATA + DISPUTE METRICS ═══════════════ */}
        <div className="row">
          {/* Country-based User Data */}
          <div className="col-xl-6">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Users by Country</h4>
              {countries.length > 0 ? (
                <div className="table-responsive" style={{ maxHeight: 400, overflowY: "auto" }}>
                  <table className="table table-borderless table-sm">
                    <thead><tr><th>Country</th><th>Total</th><th>Freelancers</th><th>Employers</th></tr></thead>
                    <tbody>
                      {countries.map((c) => (
                        <tr key={c.country}>
                          <td>{c.country}</td>
                          <td className="fw500">{c.user_count}</td>
                          <td>{c.freelancers}</td>
                          <td>{c.employers}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-muted">No country data available.</p>}
            </div>
          </div>

          {/* Dispute Metrics */}
          <div className="col-xl-6">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Dispute Metrics</h4>
              {disputes ? (
                <>
                  <div className="row mb20">
                    {[
                      { label: "Open", value: disputes.open, color: "bg-danger" },
                      { label: "Under Review", value: disputes.under_review, color: "bg-warning" },
                      { label: "Resolved", value: disputes.resolved, color: "bg-success" },
                      { label: "Closed", value: disputes.closed, color: "bg-secondary" },
                    ].map((item) => (
                      <div className="col-6 col-md-3 mb10" key={item.label}>
                        <div className="text-center p-2 bdrs4" style={{ border: "1px solid #eee" }}>
                          <div className="fz13 text-muted">{item.label}</div>
                          <div className="fw600 fz22">{item.value || 0}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb10">
                      <div className="p-3 bdrs4" style={{ background: "#f8f9fa" }}>
                        <div className="fz13 text-muted mb-1">Total Disputed Amount</div>
                        <div className="fw600 fz18">{toCurrency(disputes.total_amount_disputed)}</div>
                        <div className="fz12 text-muted">Resolved: {toCurrency(disputes.amount_resolved)}</div>
                      </div>
                    </div>
                    <div className="col-md-6 mb10">
                      <div className="p-3 bdrs4" style={{ background: "#f8f9fa" }}>
                        <div className="fz13 text-muted mb-1">Win Rate</div>
                        <div className="d-flex justify-content-between">
                          <div>
                            <div className="fz12 text-muted">Freelancer</div>
                            <div className="fw600 fz18 text-primary">{toPercent(disputes.freelancer_win_rate)}</div>
                          </div>
                          <div>
                            <div className="fz12 text-muted">Employer</div>
                            <div className="fw600 fz18 text-success">{toPercent(disputes.client_win_rate)}</div>
                          </div>
                        </div>
                        <div className="fz11 text-muted mt-1">{disputes.total_resolved_with_winner || 0} resolved disputes</div>
                      </div>
                    </div>
                  </div>
                </>
              ) : <p className="text-muted">No dispute data available.</p>}
            </div>
          </div>
        </div>

        <div className="row mt10">
          <div className="col-xl-12">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <h4 className="title fz17 mb20">Skill Assessment Center · Top 10% Curation</h4>
              <p className="text-muted mb20">
                Mark high-performing freelancers as <strong>Top 10%</strong> so clients can instantly identify trusted experts.
              </p>

              <div className="table-responsive">
                <table className="table table-borderless">
                  <thead>
                    <tr>
                      <th>Freelancer</th>
                      <th>Passed Exams</th>
                      <th>Best Score</th>
                      <th>Skill Certificates</th>
                      <th>Trust</th>
                      <th>Top 10%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assessmentFreelancers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center text-muted">No assessment data available yet.</td>
                      </tr>
                    ) : (
                      assessmentFreelancers.map((freelancer) => {
                        const isUpdating = Boolean(topTenUpdatingMap[freelancer.freelancer_id]);
                        return (
                          <tr key={freelancer.freelancer_id}>
                            <td>
                              <div className="fw600">{freelancer.freelancer_name}</div>
                              <div className="text-muted fz13">{freelancer.freelancer_title}</div>
                            </td>
                            <td>{freelancer.passed_assessments || 0}</td>
                            <td>{Number(freelancer.best_assessment_score || 0).toFixed(2)}%</td>
                            <td>{freelancer.skill_certificates || 0}</td>
                            <td>
                              <span className={`badge ${freelancer.trusted ? "bg-success" : "bg-secondary"}`}>
                                {freelancer.trusted ? "Trusted" : "Standard"}
                              </span>
                            </td>
                            <td>
                              <button
                                className={`btn btn-sm ${freelancer.is_top_ten_percent ? "btn-success" : "btn-outline-secondary"}`}
                                disabled={isUpdating}
                                onClick={() =>
                                  handleTopTenToggle(
                                    freelancer.freelancer_id,
                                    !Boolean(freelancer.is_top_ten_percent)
                                  )
                                }
                              >
                                {isUpdating ? "Updating..." : freelancer.is_top_ten_percent ? "Top 10%" : "Mark Top 10%"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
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
