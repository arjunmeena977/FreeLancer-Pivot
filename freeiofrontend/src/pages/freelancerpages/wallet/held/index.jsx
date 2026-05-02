import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import HeldBalanceSection from "@/components/dashboard/freelancesection/HeldBalanceSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Held Balance",
};

export default function HeldBalance() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <HeldBalanceSection />
      </FreelancerDashboardLayout>
    </>
  );
}
