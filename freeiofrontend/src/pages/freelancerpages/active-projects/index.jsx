import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import ActiveProjectsSection from "@/components/dashboard/freelancesection/ActiveProjectsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Active Projects",
};

export default function ActiveProjects() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <ActiveProjectsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
