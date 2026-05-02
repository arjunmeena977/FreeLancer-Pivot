import toggleStore from "@/store/toggleStore";
import DashboardHeader from "./header/DashboardHeader";
import AdminSidebar from "./sidebar/AdminSidebar";
import DashboardFooter from "./footer/DashboardFooter";

export default function AdminDashboardLayout({ children, adminRole }) {
  const isActive = toggleStore((state) => state.isDasboardSidebarActive);

  return (
    <>
      <DashboardHeader />
      <div className="dashboard_content_wrapper">
        <div
          className={`dashboard dashboard_wrapper pr30 pr0-xl ${
            isActive ? "dsh_board_sidebar_hidden" : ""
          }`}
        >
          <AdminSidebar adminRole={adminRole} />
          <div className="dashboard__main pl0-md">
            {children}
            <DashboardFooter />
          </div>
        </div>
      </div>
    </>
  );
}
