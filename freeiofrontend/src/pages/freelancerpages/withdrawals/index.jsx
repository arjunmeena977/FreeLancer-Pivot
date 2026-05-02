import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import WithdrawalsSection from "@/components/dashboard/freelancesection/WithdrawalsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Withdrawals",
};

export default function Withdrawals() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <WithdrawalsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
