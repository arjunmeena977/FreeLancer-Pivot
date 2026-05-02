import DashboardLayout from "@/components/dashboard/DashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

import SystemLogs from "@/components/dashboard/section/SystemLogs";

const metadata = {
  title: "Freeio - Freelance Marketplace | System Logs",
};

export default function DashboardSystemLogs() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <DashboardLayout>
        <SystemLogs />
      </DashboardLayout>
    </>
  );
}
