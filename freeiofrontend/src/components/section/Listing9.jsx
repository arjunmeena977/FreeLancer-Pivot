import { project1 } from "@/data/product";
import ListingOption4 from "../element/ListingOption4";
import Pagination1 from "./Pagination1";
import ProjectCard1 from "../card/ProjectCard1";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import ListingSidebarModal3 from "../modal/ListingSidebarModal3";

export default function Listing9() {
  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getJobType = listingStore((state) => state.getJobType);
  const getLevel = listingStore((state) => state.getLevel);
  const getBestSeller = listingStore((state) => state.getBestSeller);

  // category filter
  const categoryFilter = (item) =>
    getCategory?.length !== 0 ? getCategory.includes(item.category) : item;

  // price filter - handle both project price structure and job salary
  const priceFilter = (item) => {
    if (item.price && typeof item.price === 'object') {
      // Project structure with min/max
      return priceRange.min <= item.price.min && priceRange.max >= item.price.max;
    } else if (item.salary) {
      // Job structure with salary
      return priceRange.min <= item.salary && priceRange.max >= item.salary;
    }
    return true;
  };

  // job type filter
  const jobTypeFilter = (item) =>
    getJobType?.length !== 0 ? getJobType.includes(item.jobType || item.type) : item;

  // level filter
  const levelFilter = (item) =>
    getLevel?.length !== 0 ? getLevel.includes(item.level) : item;

  // sort by filter
  const sortByFilter = (item) =>
    getBestSeller === "best-seller" ? item : item.sort === getBestSeller;

  return (
    <>
      <section className="pt40 pb90">
        <div className="container">
          <ListingOption4 />
          <div className="row">
            {project1
              .slice(0, 16)
              .filter(categoryFilter)
              .filter(priceFilter)
              .filter(jobTypeFilter)
              .filter(levelFilter)
              .filter(sortByFilter)
              .map((item, i) => (
                <div key={i} className="col-md-6 col-xl-12">
                  <ProjectCard1 data={item} />
                </div>
              ))}
          </div>
          <div className="mt30">
            <Pagination1 />
          </div>
        </div>
      </section>
      <ListingSidebarModal3 />
    </>
  );
}
