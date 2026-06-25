import { useState, useEffect } from "react";
import listingStore from "@/store/listingStore";
import FreelancerCard1 from "../card/FreelancerCard1";
import ListingOption6 from "../element/ListingOption6";
import Pagination1 from "./Pagination1";
import priceStore from "@/store/priceStore";
import ListingSidebarModal5 from "../modal/ListingSidebarModal5";
import { browsePublicFreelancers } from "@/services/publicApi";

export default function Listing13() {
  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getLocation = listingStore((state) => state.getLocation);
  const getSearch = listingStore((state) => state.getSearch);
  const getLevel = listingStore((state) => state.getLevel);
  const getSpeak = listingStore((state) => state.getSpeak);
  const getBestSeller = listingStore((state) => state.getBestSeller);
  const normalizedSearch = getSearch.trim().toLowerCase();

  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFreelancers = async () => {
      try {
        setLoading(true);
        // Fetch up to 100 for local filtering
        const params = { limit: 100, offset: 0 };
        if (normalizedSearch) params.q = normalizedSearch;
        const response = await browsePublicFreelancers(params);
        
        const rawData = response?.data || [];
        const transformedData = rawData.map(f => ({
          id: f.id,
          image: f.profileImage || "/images/team/fl-1.png",
          name: `${f.firstName || ''} ${f.lastName || ''}`.trim() || 'Anonymous',
          profession: f.title || 'Freelancer',
          rating: f.rating || 0,
          reviews: f.ratingsCount || 0,
          tags: f.skills || [],
          skill: f.skills?.[0] || 'General',
          location: f.location || 'Remote',
          price: f.hourlyRate || 0,
          deliveryTime: "1-3 Days",
          level: "new",
          language: "english",
          sort: "best-seller",
        }));
        setFreelancers(transformedData);
      } catch (error) {
        console.error("Error fetching freelancers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFreelancers();
  }, [normalizedSearch]);

  // category filter
  const categoryFilter = (item) =>
    getCategory?.length !== 0 ? getCategory.includes(item.skill) : item;

  // salary filter
  const priceFilter = (item) =>
    priceRange.min <= item.price && priceRange.max >= item.price;

  // location filter
  const locationFilter = (item) =>
    getLocation?.length !== 0
      ? getLocation.includes(item.location.split(" ").join("-").toLowerCase())
      : item;

  const searchFilter = (item) => {
    if (!normalizedSearch) {
      return true;
    }

    const searchableValues = [
      item.name,
      item.profession,
      item.skill,
      item.title,
      item.location?.split("-").join(" "),
      ...(item.tags || []),
    ];

    return searchableValues.some(
      (value) =>
        typeof value === "string" &&
        value.toLowerCase().includes(normalizedSearch),
    );
  };

  // level filter
  const levelFilter = (item) =>
    getLevel?.length !== 0 ? getLevel.includes(item.level) : item;

  // speak filter
  const languageFilter = (item) =>
    getSpeak?.length !== 0
      ? getSpeak.includes(item.language.toLowerCase())
      : item;

  // sort by filter
  const sortByFilter = (item) =>
    getBestSeller === "best-seller" ? item : item.sort === getBestSeller;

  return (
    <>
      <section className="pt30 pb90">
        <div className="container">
          <ListingOption6 />
          <div className="row">
            {loading ? (
              <div className="col-12 text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading freelancers...</p>
              </div>
            ) : freelancers.length === 0 ? (
              <div className="col-12 text-center py-5">
                <h4>No freelancers found</h4>
                <p className="text-muted">Try adjusting your search criteria.</p>
              </div>
            ) : (
              freelancers
                .slice(0, 12)
                .filter(categoryFilter)
                .filter(priceFilter)
                .filter(locationFilter)
                .filter(searchFilter)
                .filter(levelFilter)
                .filter(languageFilter)
                .filter(sortByFilter)
                .map((item, i) => (
                  <div key={i} className="col-md-6 col-lg-4 col-xl-3">
                    <FreelancerCard1 data={item} />
                  </div>
                ))
            )}
          </div>
          <div className="row mt30">
            <Pagination1 />
          </div>
        </div>
      </section>
      <ListingSidebarModal5 />
    </>
  );
}
