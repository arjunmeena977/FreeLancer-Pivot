import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import PortfolioSection from "@/components/dashboard/freelancesection/PortfolioSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Portfolio",
};

export default function Portfolio() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <PortfolioSection />
      </FreelancerDashboardLayout>
    </>
  );
}
