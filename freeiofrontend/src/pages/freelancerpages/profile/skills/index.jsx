import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import SkillsSection from "@/components/dashboard/freelancesection/SkillsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Skills",
};

export default function Skills() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <SkillsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
