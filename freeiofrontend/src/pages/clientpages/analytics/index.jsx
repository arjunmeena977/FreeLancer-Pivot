import React from "react";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import ClientAnalyticsDashboard from "@/components/dashboard/clientsection/ClientAnalyticsDashboard";

const metadata = { title: "Freeio - Client Analytics" };

export default function Analytics() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      
      <ClientDashboardLayout>
        <div className="dashboard__content hover-bgc-color">
          <div className="row pb40">
            <div className="col-lg-12">
              <div className="dashboard_title_area">
                <h2>Client Analytics</h2>
                <p className="text">
                  Insights into your projects, spending, milestones, and freelancer performance.
                </p>
              </div>
            </div>
          </div>
          <ClientAnalyticsDashboard />
        </div>
      </ClientDashboardLayout>
    </>
  );
}
