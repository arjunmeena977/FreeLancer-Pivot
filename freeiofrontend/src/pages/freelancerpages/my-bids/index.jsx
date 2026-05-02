import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import EarningsSection from "@/components/dashboard/freelancesection/EarningsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import BidsStatsSection from "@/components/dashboard/freelancesection/BidsStatsSection";

const metadata = {
  title: "Freeio - Earnings Analytics",
};

export default function EarningsAnalytics() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <BidsStatsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
