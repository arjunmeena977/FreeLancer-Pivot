import { useLocation } from "react-router-dom";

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

// categories_list_section overflow-hidden

export default function TabSection1() {
  const [getCurrentTab, setCurrentTab] = useState("All Categories");
  const getCategory = listingStore((state) => state.getCategory);
  const setCategory = listingStore((state) => state.setCategory);

  const { pathname } = useLocation();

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
      <section
        className={`categories_list_section overflow-hidden ${
          pathname === "/home-3" ? "bgc-thm5" : ""
        }`}
      >
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="listings_category_nav_list_menu">
                <ul className="mb0 d-flex ps-0">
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
