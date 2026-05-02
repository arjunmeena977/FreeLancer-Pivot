import Careers from "@/components/section/Careers";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio | Careers",
  description:
    "Explore career opportunities at Freeio and join a team shaping the future of freelancing and remote work.",
};

export default function CareerPage() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <Careers />
    </>
  );
}
