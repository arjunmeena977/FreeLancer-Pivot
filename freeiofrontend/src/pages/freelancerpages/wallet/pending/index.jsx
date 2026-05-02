import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import PendingBalanceSection from "@/components/dashboard/freelancesection/PendingBalanceSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Pending Balance",
};

export default function PendingBalance() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <PendingBalanceSection />
      </FreelancerDashboardLayout>
    </>
  );
}
