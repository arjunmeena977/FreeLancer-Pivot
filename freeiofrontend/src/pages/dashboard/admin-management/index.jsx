import DashboardLayout from "@/components/dashboard/DashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

import AdminManagement from "@/components/dashboard/section/AdminManagement";

const metadata = {
  title: "Freeio - Freelance Marketplace | Admin Management",
};

export default function DashboardAdminManagement() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <DashboardLayout>
        <AdminManagement />
      </DashboardLayout>
    </>
  );
}
