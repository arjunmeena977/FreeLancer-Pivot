import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import SubscriptionsSection from "@/components/dashboard/freelancesection/SubscriptionsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Subscriptions",
};

export default function Subscriptions() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <SubscriptionsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
