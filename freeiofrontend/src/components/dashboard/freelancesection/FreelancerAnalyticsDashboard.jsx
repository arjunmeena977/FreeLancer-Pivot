import { useState, useEffect } from "react";
import {
  getAnalyticsOverview,
  getBidAnalytics,
  getEarningsAnalytics,
  getRatingAnalytics,
  getCategoryRevenue,
  getSubscriptionUsage,
} from "@/services/freelancerApi";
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
import DashboardNavigation from "../header/DashboardNavigation";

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

export default function FreelancerAnalyticsDashboard() {
  const [overview, setOverview] = useState(null);
  const [bidData, setBidData] = useState(null);
  const [earningsData, setEarningsData] = useState([]);
  const [ratingData, setRatingData] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [earningsPeriod, setEarningsPeriod] = useState("monthly");

  useEffect(() => {
    fetchAllAnalytics();
  }, []);

  useEffect(() => {
    getEarningsAnalytics(earningsPeriod)
      .then(setEarningsData)
      .catch(() => setEarningsData([]));
  }, [earningsPeriod]);

  const fetchAllAnalytics = async () => {
    setLoading(true);
    try {
      const [ov, bids, earnings, ratings, categories, subscription] =
        await Promise.allSettled([
          getAnalyticsOverview(),
          getBidAnalytics(365),
          getEarningsAnalytics(earningsPeriod),
          getRatingAnalytics(),
          getCategoryRevenue(),
          getSubscriptionUsage(),
        ]);
      if (ov.status === "fulfilled") setOverview(ov.value);
      if (bids.status === "fulfilled") setBidData(bids.value);
      if (earnings.status === "fulfilled") setEarningsData(earnings.value);
      if (ratings.status === "fulfilled") setRatingData(ratings.value);
      if (categories.status === "fulfilled") setCategoryData(categories.value);
      if (subscription.status === "fulfilled")
        setSubscriptionData(subscription.value);
    } catch (err) {
      console.error("Analytics fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Computed values
  const totalBids = Number(bidData?.total_bids || 0);
  const wonBids = Number(bidData?.won_bids || 0);
  const lostBids = Number(bidData?.lost_bids || 0);
  const pendingBids = Number(bidData?.pending_bids || 0);
  const successRatio =
    totalBids > 0 ? ((wonBids / totalBids) * 100).toFixed(1) : "0.0";
  const avgBidAmount = Number(bidData?.avg_bid_amount || 0).toFixed(2);

  // Rating values
  const avgRating = Number(ratingData?.average_rating || 0).toFixed(1);
  const totalReviews = Number(ratingData?.total_reviews || 0);
  const starBreakdown = [
    Number(ratingData?.five_star || 0),
    Number(ratingData?.four_star || 0),
    Number(ratingData?.three_star || 0),
    Number(ratingData?.two_star || 0),
    Number(ratingData?.one_star || 0),
  ];

  // Sub-ratings
  const subRatings = [
    {
      label: "Communication",
      value: Number(ratingData?.avg_communication || 0).toFixed(1),
    },
    {
      label: "Quality",
      value: Number(ratingData?.avg_quality || 0).toFixed(1),
    },
    {
      label: "Professionalism",
      value: Number(ratingData?.avg_professionalism || 0).toFixed(1),
    },
  ];

  // Subscription
  const subPlan = subscriptionData?.plan_name || "Free";
  const subCreditsUsed = Number(subscriptionData?.used_bid_credits || 0);
  const subCreditsTotal = Number(subscriptionData?.bid_credits || 10);
  const subCreditsRemaining = Number(subscriptionData?.remaining_credits || 0);
  const subUsagePct = Number(subscriptionData?.usage_percentage || 0);
  const subDaysRemaining = Number(subscriptionData?.days_remaining || 0);

  // Chart data: Earnings trend
  const earningsChart = {
    labels: Array.isArray(earningsData)
      ? earningsData.map((e) => e.period)
      : [],
    datasets: [
      {
        label: "Earnings ($)",
        data: Array.isArray(earningsData)
          ? earningsData.map((e) => Number(e.total_earned || 0))
          : [],
        borderColor: "#5bbb7b",
        backgroundColor: "rgba(91,187,123,0.15)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Chart data: Bids breakdown doughnut
  const bidsChart = {
    labels: ["Won", "Lost", "Pending"],
    datasets: [
      {
        data: [wonBids, lostBids, pendingBids],
        backgroundColor: ["#5bbb7b", "#e74c3c", "#f39c12"],
        borderWidth: 2,
        hoverBorderWidth: 3,
      },
    ],
  };

  // Chart data: Category revenue bar chart
  const catColors = [
    "#5bbb7b",
    "#1565C0",
    "#f39c12",
    "#e74c3c",
    "#9b59b6",
    "#1abc9c",
    "#e67e22",
    "#3498db",
  ];
  const categoryChart = {
    labels: Array.isArray(categoryData)
      ? categoryData.map((c) => c.category || "Other")
      : [],
    datasets: [
      {
        label: "Revenue ($)",
        data: Array.isArray(categoryData)
          ? categoryData.map((c) => Number(c.total_revenue || 0))
          : [],
        backgroundColor: Array.isArray(categoryData)
          ? categoryData.map((_, i) => catColors[i % catColors.length])
          : [],
        borderRadius: 6,
      },
    ],
  };

  // Star distribution bar (horizontal)
  const ratingBarChart = {
    labels: ["5 Star", "4 Star", "3 Star", "2 Star", "1 Star"],
    datasets: [
      {
        label: "Reviews",
        data: starBreakdown,
        backgroundColor: [
          "#5bbb7b",
          "#82c91e",
          "#f39c12",
          "#e67e22",
          "#e74c3c",
        ],
        borderRadius: 4,
      },
    ],
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="text-center py-5">
          <div className="spinner-border text-thm" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <DashboardNavigation />
        </div>
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Freelancer Analytics</h2>
            <p className="text">
              Complete overview of your bids, earnings, ratings, and
              performance.
            </p>
          </div>
        </div>
      </div>

      {/* ===== ROW 1: Bid Stats Cards ===== */}
      <div className="row mb30">
        <div className="col-sm-6 col-xxl-3">
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">Total Bids</div>
              <div className="title">{totalBids}</div>
              <div className="text fz14">
                <span className="text-thm">{pendingBids}</span> Pending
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
              <div className="fz15">Bids Won</div>
              <div className="title text-success">{wonBids}</div>
              <div className="text fz14">
                Avg Bid:{" "}
                <span className="text-thm">${avgBidAmount}</span>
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
              <div className="fz15">Bids Lost</div>
              <div className="title text-danger">{lostBids}</div>
              <div className="text fz14">
                Success Rate:{" "}
                <span className="text-thm">{successRatio}%</span>
              </div>
            </div>
            <div className="icon text-center">
              <i className="flaticon-cancel" />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xxl-3">
          <div className="d-flex align-items-center justify-content-between statistics_funfact">
            <div className="details">
              <div className="fz15">Total Earned</div>
              <div className="title">
                ${Number(overview?.total_earned || 0).toLocaleString()}
              </div>
              <div className="text fz14">
                Available:{" "}
                <span className="text-thm">
                  ${Number(overview?.available_balance || 0).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="icon text-center">
              <i className="flaticon-dollar" />
            </div>
          </div>
        </div>
      </div>

      {/* ===== ROW 2: Bid Breakdown + Earnings Chart ===== */}
      <div className="row mb30">
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Bid Breakdown</h5>
            </div>
            <div
              style={{
                maxWidth: 260,
                margin: "0 auto",
              }}
            >
              <Doughnut
                data={bidsChart}
                options={{
                  cutout: "65%",
                  plugins: {
                    legend: { display: true, position: "bottom" },
                  },
                }}
              />
            </div>
            <div className="mt20 text-center">
              <span className="badge bg-success me-2">
                Won: {wonBids}
              </span>
              <span className="badge bg-danger me-2">
                Lost: {lostBids}
              </span>
              <span className="badge bg-warning text-dark">
                Pending: {pendingBids}
              </span>
            </div>
          </div>
        </div>
        <div className="col-xl-8">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="d-flex align-items-center justify-content-between bdrb1 pb15 mb25">
              <h5 className="list-title mb-0">Earnings Trend</h5>
              <select
                className="form-select form-select-sm"
                style={{ width: "auto" }}
                value={earningsPeriod}
                onChange={(e) => setEarningsPeriod(e.target.value)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <Line
              data={earningsChart}
              options={{
                responsive: true,
                scales: { y: { beginAtZero: true } },
                plugins: {
                  legend: { display: false },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* ===== ROW 3: Ratings Overview ===== */}
      <div className="row mb30">
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Ratings Overview</h5>
            </div>
            <div className="text-center mb20">
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 700,
                  color: "#5bbb7b",
                  lineHeight: 1,
                }}
              >
                {avgRating}
              </div>
              <div className="mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i
                    key={star}
                    className={`fas fa-star${
                      star <= Math.round(Number(avgRating)) ? "" : " text-muted"
                    }`}
                    style={{
                      color:
                        star <= Math.round(Number(avgRating))
                          ? "#f39c12"
                          : "#ddd",
                      fontSize: 18,
                    }}
                  />
                ))}
              </div>
              <p className="text-muted fz14 mt-1">
                {totalReviews} review{totalReviews !== 1 ? "s" : ""}
              </p>
            </div>
            {/* Sub-ratings */}
            {subRatings.map((sr) => (
              <div
                key={sr.label}
                className="d-flex align-items-center justify-content-between mb10"
              >
                <span className="fz14">{sr.label}</span>
                <div className="d-flex align-items-center">
                  <div
                    className="progress"
                    style={{
                      width: 100,
                      height: 8,
                      marginRight: 8,
                    }}
                  >
                    <div
                      className="progress-bar"
                      style={{
                        width: `${(Number(sr.value) / 5) * 100}%`,
                        backgroundColor: "#5bbb7b",
                      }}
                    />
                  </div>
                  <span className="fw500 fz14">{sr.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Rating Distribution</h5>
            </div>
            <Bar
              data={ratingBarChart}
              options={{
                indexAxis: "y",
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  x: { beginAtZero: true, ticks: { stepSize: 1 } },
                },
              }}
            />
          </div>
        </div>
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative h-100">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Subscription Usage</h5>
            </div>
            <div className="text-center mb20">
              <span
                className="badge rounded-pill px-3 py-2 mb15"
                style={{
                  fontSize: 16,
                  backgroundColor: "#5bbb7b",
                  color: "#fff",
                }}
              >
                {subPlan}
              </span>
            </div>
            {/* Credits usage circular display */}
            <div className="text-center mb15">
              <div
                style={{
                  position: "relative",
                  width: 140,
                  height: 140,
                  margin: "0 auto",
                }}
              >
                <svg viewBox="0 0 36 36" style={{ width: 140, height: 140 }}>
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#eee"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={subUsagePct > 80 ? "#e74c3c" : "#5bbb7b"}
                    strokeWidth="3"
                    strokeDasharray={`${subUsagePct}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 700 }}>
                    {subUsagePct}%
                  </div>
                  <div
                    className="text-muted"
                    style={{ fontSize: 11 }}
                  >
                    used
                  </div>
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-between fz14 mb10">
              <span>Credits Used</span>
              <span className="fw500">
                {subCreditsUsed} / {subCreditsTotal}
              </span>
            </div>
            <div className="d-flex justify-content-between fz14 mb10">
              <span>Remaining</span>
              <span className="fw500 text-success">{subCreditsRemaining}</span>
            </div>
            {subDaysRemaining > 0 && (
              <div className="d-flex justify-content-between fz14">
                <span>Days Left</span>
                <span className="fw500">{Math.round(subDaysRemaining)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== ROW 4: Revenue per Category ===== */}
      <div className="row mb30">
        <div className="col-xl-8">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Revenue per Category</h5>
            </div>
            {Array.isArray(categoryData) && categoryData.length > 0 ? (
              <Bar
                data={categoryChart}
                options={{
                  responsive: true,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (v) => `$${v}`,
                      },
                    },
                  },
                }}
              />
            ) : (
              <p className="text-muted text-center py-4">
                No category revenue data yet. Complete projects to see
                breakdown.
              </p>
            )}
          </div>
        </div>
        <div className="col-xl-4">
          <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
            <div className="bdrb1 pb15 mb25">
              <h5 className="list-title">Performance Summary</h5>
            </div>
            <div className="d-flex justify-content-between align-items-center mb15 pb15 bdrb1">
              <span className="fz14">Active Projects</span>
              <span className="fw600 fz16">
                {overview?.active_projects || 0}
              </span>
            </div>
            <div className="d-flex justify-content-between align-items-center mb15 pb15 bdrb1">
              <span className="fz14">Completed Projects</span>
              <span className="fw600 fz16">
                {overview?.completed_projects || 0}
              </span>
            </div>
            <div className="d-flex justify-content-between align-items-center mb15 pb15 bdrb1">
              <span className="fz14">Success Rate</span>
              <span className="fw600 fz16 text-success">{successRatio}%</span>
            </div>
            <div className="d-flex justify-content-between align-items-center mb15 pb15 bdrb1">
              <span className="fz14">Avg Rating</span>
              <span className="fw600 fz16">
                {avgRating}{" "}
                <i className="fas fa-star" style={{ color: "#f39c12", fontSize: 14 }} />
              </span>
            </div>
            <div className="d-flex justify-content-between align-items-center mb15 pb15 bdrb1">
              <span className="fz14">Total Earned</span>
              <span className="fw600 fz16">
                ${Number(overview?.total_earned || 0).toLocaleString()}
              </span>
            </div>
            <div className="d-flex justify-content-between align-items-center mb15 pb15 bdrb1">
              <span className="fz14">Pending Balance</span>
              <span className="fw600 fz16 text-warning">
                ${Number(overview?.pending_balance || 0).toLocaleString()}
              </span>
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <span className="fz14">Profile Completion</span>
              <span className="fw600 fz16">
                {overview?.profile_completion || 0}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
