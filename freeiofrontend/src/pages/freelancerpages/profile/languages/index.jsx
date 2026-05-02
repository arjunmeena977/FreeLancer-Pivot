import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import LanguagesSection from "@/components/dashboard/freelancesection/LanguagesSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Languages",
};

export default function Languages() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <LanguagesSection />
      </FreelancerDashboardLayout>
    </>
  );
}
