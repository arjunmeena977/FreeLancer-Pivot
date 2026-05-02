import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import SecuritySection from "@/components/dashboard/freelancesection/SecuritySection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Security",
};

export default function Security() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <SecuritySection />
      </FreelancerDashboardLayout>
    </>
  );
}
