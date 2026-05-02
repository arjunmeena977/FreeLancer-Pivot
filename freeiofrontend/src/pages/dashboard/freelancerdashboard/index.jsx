import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import FreelancerDashboardInfo from "@/components/dashboard/section/FreelancerDashboardInfo";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Freelancer Dashboard",
};

export default function FreelancerDashboard() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <FreelancerDashboardInfo />
      </FreelancerDashboardLayout>
    </>
  );
}
