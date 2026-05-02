import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import WalletSection from "@/components/dashboard/freelancesection/WalletSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Wallet",
};

export default function Wallet() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <WalletSection />
      </FreelancerDashboardLayout>
    </>
  );
}
