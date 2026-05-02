import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import SkillAssessmentSection from "@/components/dashboard/freelancesection/SkillAssessmentSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Skill Assessment",
};

export default function SkillAssessment() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <SkillAssessmentSection />
      </FreelancerDashboardLayout>
    </>
  );
}
