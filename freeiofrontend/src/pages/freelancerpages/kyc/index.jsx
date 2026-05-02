import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import KYCSection from "@/components/dashboard/freelancesection/KYCSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - KYC Verification",
};

export default function KYC() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <KYCSection />
      </FreelancerDashboardLayout>
    </>
  );
}
