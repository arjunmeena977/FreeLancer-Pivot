import { useState, useEffect } from "react";
import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import FreelancerFeed from "@/components/dashboard/freelancesection/FreelancerFeed";
import FreelancerRightSidebar from "@/components/dashboard/freelancesection/FreelancerRightSidebar";
import MetaComponent from "@/components/common/MetaComponent";
import { getDashboard } from "@/services/freelancerApi";

const metadata = {
  title: "Freeio - Freelancer Dashboard",
};

export default function FreelancerDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        const data = await getDashboard();
        setDashboardData(data);
      } catch (err) {
        console.error("Error fetching freelancer dashboard:", err);
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  return (
    <>
      <MetaComponent meta={metadata} />
      <FreelancerDashboardLayout>
        <div className="container mt-3 mt-lg-5 pt-3">
          {loading ? (
            <div className="row justify-content-center py-5">
              <div className="col-auto text-center">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2 text-muted">Loading dashboard...</p>
              </div>
            </div>
          ) : error ? (
            <div className="row">
              <div className="col-12">
                <div className="alert alert-danger" role="alert">
                  <strong>Error:</strong> {error}
                </div>
              </div>
            </div>
          ) : (
            <div className="row">
              <div className="col-lg-8">
                <FreelancerFeed 
                  overview={dashboardData?.overview} 
                  recentBids={dashboardData?.recentBids || []}
                  recentActivities={dashboardData?.recentActivities || []}
                />
              </div>
              <div className="col-lg-4">
                <FreelancerRightSidebar 
                  overview={dashboardData?.overview} 
                  profile={dashboardData?.profile}
                />
              </div>
            </div>
          )}
        </div>
      </FreelancerDashboardLayout>
    </>
  );
}
