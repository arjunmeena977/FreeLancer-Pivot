import TrustSafety from "@/components/section/TrustSafety";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio | Trust & Safety",
  description:
    "Learn how Freeio keeps its marketplace secure, protects users, and promotes trust between freelancers and clients.",
};

export default function TrustSafetyPage() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <TrustSafety />
    </>
  );
}
