import { useState, useEffect } from "react";
import { getDashboard } from "@/services/freelancerApi";
import DoughnutChart from "../chart/DoughnutChart";
import LineChart from "../chart/LineChart";
import DashboardNavigation from "../header/DashboardNavigation";

export default function EarningsSection() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await getDashboard();
      setDashboardData(data);
    } catch (err) {
      console.error("Error fetching dashboard:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <DashboardNavigation />
          </div>
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Earnings Analytics</h2>
              <p className="text">Track your earnings and performance metrics.</p>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Active Projects</div>
                <div className="title">{dashboardData?.stats?.active_projects || 0}</div>
                <div className="text fz14">
                  <span className="text-thm">{dashboardData?.stats?.in_progress_projects || 0}</span> In Progress
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-briefcase" />
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Total Earned</div>
                <div className="title">${dashboardData?.stats?.total_earned || '0.00'}</div>
                <div className="text fz14">
                  <span className="text-thm">${dashboardData?.stats?.this_month_earnings || '0.00'}</span> This Month
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-dollar" />
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xxl-3">
            <div className="d-flex align-items-center justify-content-between statistics_funfact">
              <div className="details">
                <div className="fz15">Active Proposals</div>
                <div className="title">{dashboardData?.stats?.active_bids || 0}</div>
                <div className="text fz14">
                  <span className="text-thm">{dashboardData?.stats?.pending_bids || 0}</span> Pending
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
                <div className="fz15">Messages</div>
                <div className="title">{dashboardData?.stats?.total_messages || 0}</div>
                <div className="text fz14">
                  <span className="text-thm">{dashboardData?.stats?.unread_messages || 0}</span> Unread
                </div>
              </div>
              <div className="icon text-center">
                <i className="flaticon-chat" />
              </div>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-xl-7">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="bdrb1 pb15 mb25">
                <h5 className="list-title">Earnings Statistics</h5>
              </div>
              <div className="dashboard_chart_wrapper">
                <LineChart />
              </div>
            </div>
          </div>
          <div className="col-xl-5">
            <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
              <div className="bdrb1 pb15 mb25">
                <h5 className="list-title">Service Categories</h5>
              </div>
              <div className="dashboard_chart_wrapper">
                <DoughnutChart />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
