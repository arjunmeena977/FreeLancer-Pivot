import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import NotificationsSection from "@/components/dashboard/freelancesection/NotificationsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Notifications",
};

export default function Notifications() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <NotificationsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
