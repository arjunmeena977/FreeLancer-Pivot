import PrivacyPolicy from "@/components/section/PrivacyPolicy";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Freelance Marketplace | Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <PrivacyPolicy />
    </>
  );
}
