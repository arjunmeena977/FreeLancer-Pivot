import HelpSupport from "@/components/section/HelpSupport";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio | Help & Support",
  description:
    "Get help, find answers, and contact support for any questions related to Freeio.",
};

export default function HelpSupportPage() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <HelpSupport />
    </>
  );
}
