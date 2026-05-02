import Hero9 from "@/components/hero/Hero9";
import BrowserCategory2 from "@/components/section/BrowserCategory2";
import HighestRated3 from "@/components/section/HighestRated3";
import OurCta5 from "@/components/section/OurCta5";
import OurFunFact3 from "@/components/section/OurFunFact3";
import OurPartner1 from "@/components/section/OurPartner1";
import PopularService1 from "@/components/section/PopularService1";
import SkillArea1 from "@/components/section/SkillArea1";
import TrendingService5 from "@/components/section/TrendingService5";

import MetaComponent from "@/components/common/MetaComponent";
const metadata = {
  title: "Freeio - Freelance Marketplace ReactJs Template | Home 9",
};

export default function HomePage9() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <Hero9 />
      <OurPartner1 />
      <BrowserCategory2 />
      <PopularService1 />
      <OurCta5 />
      <HighestRated3 />
      <OurFunFact3 />
      <TrendingService5 />
      <SkillArea1 />
    </>
  );
}
