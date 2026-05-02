import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import DisputesSection from "@/components/dashboard/freelancesection/DisputesSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Disputes",
};

export default function Disputes() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <DisputesSection />
      </FreelancerDashboardLayout>
    </>
  );
}
