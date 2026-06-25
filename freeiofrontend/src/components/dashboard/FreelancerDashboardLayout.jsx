import toggleStore from "@/store/toggleStore";
import FreelancerHeader from "./header/FreelancerHeader";
import DashboardFooter from "./footer/DashboardFooter";

export default function FreelancerDashboardLayout({ children }) {
  return (
    <>
      <FreelancerHeader />
      <div className="freelancer-dashboard-content bg-light" style={{ minHeight: "100vh", paddingBottom: "50px" }}>
        {children}
      </div>
      <DashboardFooter />
    </>
  );
}
