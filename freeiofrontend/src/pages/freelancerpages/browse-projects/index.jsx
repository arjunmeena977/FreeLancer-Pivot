import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import BrowseProjectsSection from "@/components/dashboard/freelancesection/BrowseProjectsSection";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Browse Projects | Freelancer Marketplace",
};

export default function BrowseProjects() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <FreelancerDashboardLayout>
        <BrowseProjectsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
