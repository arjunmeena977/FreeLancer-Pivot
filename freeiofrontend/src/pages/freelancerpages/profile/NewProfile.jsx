import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import NewFreelancerProfile from "@/components/dashboard/freelancesection/NewFreelancerProfile";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

export default function NewProfile() {
  return (
    <>
      <MetaComponent meta={{ title: "My Profile - Freeio" }} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <NewFreelancerProfile />
      </FreelancerDashboardLayout>
    </>
  );
}
