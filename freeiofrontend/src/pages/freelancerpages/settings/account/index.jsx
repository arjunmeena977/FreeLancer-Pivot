import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import AccountSettingsSection from "@/components/dashboard/freelancesection/AccountSettingsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Account Settings",
};

export default function AccountSettings() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <AccountSettingsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
