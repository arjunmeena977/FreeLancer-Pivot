import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import ClientDashboardInfo from "@/components/dashboard/section/ClientDashboardInfo";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Client Dashboard",
};

export default function ClientDashboard() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <ClientDashboardLayout>
        <ClientDashboardInfo />
      </ClientDashboardLayout>
    </>
  );
}
