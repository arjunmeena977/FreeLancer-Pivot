import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import FreelancerAnalyticsDashboard from "@/components/dashboard/freelancesection/FreelancerAnalyticsDashboard";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Freelancer Analytics",
};

export default function EarningsAnalytics() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <FreelancerAnalyticsDashboard />
      </FreelancerDashboardLayout>
    </>
  );
}
