import DashboardLayout from "@/components/dashboard/DashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

import SubscriptionControl from "@/components/dashboard/section/SubscriptionControl";

const metadata = {
  title: "Freeio - Freelance Marketplace | Subscribtion",
};

export default function DasbPageSubscribtion() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <DashboardLayout>
        <SubscriptionControl />
      </DashboardLayout>
    </>
  );
}
