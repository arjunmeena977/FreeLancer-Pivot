import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import CertificationsSection from "@/components/dashboard/freelancesection/CertificationsSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Certifications",
};

export default function Certifications() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <FreelancerDashboardLayout>
        <CertificationsSection />
      </FreelancerDashboardLayout>
    </>
  );
}
