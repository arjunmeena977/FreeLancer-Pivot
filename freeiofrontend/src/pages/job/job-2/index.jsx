import Breadcumb12 from "@/components/breadcumb/Breadcumb12";

import BrowseProjectsSection from "@/components/dashboard/freelancesection/BrowseProjectsSection";

import MetaComponent from "@/components/common/MetaComponent";
const metadata = {
  title: "Freeio - Freelance Marketplace | Browse Jobs",
};

export default function JobPage2() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <Breadcumb12 />
      <BrowseProjectsSection />
    </>
  );
}
