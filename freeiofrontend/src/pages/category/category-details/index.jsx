import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import Listing13 from "@/components/section/Listing13";
import TabSection1 from "@/components/section/TabSection1";
import MetaComponent from "@/components/common/MetaComponent";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import { getCategorySearchKeyword } from "@/utils/categoryDetails";

export default function CategoryDetailsPage() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "All Categories";
  const section = searchParams.get("section") || "";
  const detail = searchParams.get("detail") || "";

  const setDeliveryTime = listingStore((state) => state.setDeliveryTime);
  const setLevel = listingStore((state) => state.setLevel);
  const setLocation = listingStore((state) => state.setLocation);
  const setBestSeller = listingStore((state) => state.setBestSeller);
  const setDesginTool = listingStore((state) => state.setDesginTool);
  const setSpeak = listingStore((state) => state.setSpeak);
  const setSearch = listingStore((state) => state.setSearch);
  const setCategory = listingStore((state) => state.setCategory);
  const setProjectType = listingStore((state) => state.setProjectType);
  const setEnglishLevel = listingStore((state) => state.setEnglishLevel);
  const setJobType = listingStore((state) => state.setJobType);
  const setNoOfEmployee = listingStore((state) => state.setNoOfEmployee);
  const setPriceRange = priceStore((state) => state.priceRangeHandler);

  const resolvedSearchTerm = useMemo(() => {
    if (detail) return detail;
    if (section) return section;
    return getCategorySearchKeyword(category);
  }, [category, detail, section]);

  useEffect(() => {
    setDeliveryTime("");
    setLevel([]);
    setLocation([]);
    setBestSeller("best-seller");
    setDesginTool([]);
    setSpeak([]);
    setPriceRange(0, 100000);
    setCategory([]);
    setProjectType([]);
    setEnglishLevel([]);
    setJobType([]);
    setNoOfEmployee([]);
    setSearch(resolvedSearchTerm);
  }, [
    resolvedSearchTerm,
    setBestSeller,
    setCategory,
    setDeliveryTime,
    setDesginTool,
    setEnglishLevel,
    setJobType,
    setLevel,
    setLocation,
    setNoOfEmployee,
    setPriceRange,
    setProjectType,
    setSearch,
    setSpeak,
  ]);

  const metadata = {
    title: `Freeio - ${detail || category} Category`,
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <TabSection1 />
      <Breadcumb3 path={["Home", "Categories", category, detail || section || "All"]} />
      <section className="pt10 pb0">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="main-title">
                <h2 className="title mb10">{detail || category}</h2>
                <p className="paragraph mb-0">
                  Showing freelancer results for {resolvedSearchTerm}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Listing13 />
    </>
  );
}
