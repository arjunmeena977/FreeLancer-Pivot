import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import EditProfileSection from "@/components/dashboard/freelancesection/EditProfileSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Edit Profile",
};

export default function EditProfile() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <EditProfileSection />
      </FreelancerDashboardLayout>
    </>
  );
}
