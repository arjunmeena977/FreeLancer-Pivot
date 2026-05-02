import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import FreelancerMessagesSection from "@/components/dashboard/freelancesection/FreelancerMessagesSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Messages",
};

export default function FreelancerMessages() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <FreelancerMessagesSection />
      </FreelancerDashboardLayout>
    </>
  );
}
