import { useState, useEffect } from "react";
import listingStore from "@/store/listingStore";

const categories = [
  "All Categories",
  "Graphics Design",
  "Digital Marketing",
  "Writing Translation",
  "Video Animation",
  "Music Audio",
  "Programming Tech",
  "Business",
  "Lifestyle",
  "Trending",
];

export default function TabSection2() {
  const [getCurrentTab, setCurrentTab] = useState("All Categories");
  const getCategory = listingStore((state) => state.getCategory);
  const setCategory = listingStore((state) => state.setCategory);

  // Handle tab click
  const handleTabClick = (category) => {
    setCurrentTab(category);
    
    // Clear all categories first
    if (getCategory.length > 0) {
      setCategory([]);
    }
    
    // If not "All Categories", set the selected category
    if (category !== "All Categories") {
      // Small delay to ensure previous clear is processed
      setTimeout(() => {
        setCategory(category);
      }, 10);
    }
  };

  // Sync local state with store on mount
  useEffect(() => {
    if (getCategory.length === 0) {
      setCurrentTab("All Categories");
    } else if (getCategory.length === 1) {
      const activeCategory = categories.find(cat => getCategory.includes(cat));
      if (activeCategory) {
        setCurrentTab(activeCategory);
      }
    }
  }, [getCategory]);

  return (
    <>
      <section className="categories_list_section overflow-hidden border-0">
        <div className="container bgc-thm3">
          <div className="row">
            <div className="col-lg-12">
              <div className="listings_category_nav_list_menu at-home4">
                <ul className="mb0 d-flex justify-content-center mx-auto ps-0">
                  {categories.map((item, index) => (
                    <li key={index}>
                      <a
                        onClick={() => handleTabClick(item)}
                        className={getCurrentTab == item ? "active" : ""}
                        style={{ cursor: "pointer" }}
                      >
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
