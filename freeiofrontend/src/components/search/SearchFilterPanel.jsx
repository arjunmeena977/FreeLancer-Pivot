import { ChevronDown } from "lucide-react";
import { useState } from "react";
import "./SearchFilterPanel.css";

const CATEGORIES = [
  "Web Development",
  "Mobile App Development",
  "UI/UX Design",
  "Graphic Design",
  "Content Writing",
  "SEO Services",
  "Digital Marketing",
  "Data Analysis",
  "Video Editing",
  "WordPress Development",
];

const LOCATIONS = [
  { name: "United States", code: "us" },
  { name: "United Kingdom", code: "uk" },
  { name: "Canada", code: "ca" },
  { name: "India", code: "in" },
  { name: "Australia", code: "au" },
  { name: "Germany", code: "de" },
  { name: "France", code: "fr" },
];

const PRICE_PRESETS = [
  { label: "Any Price", min: 0, max: 100000 },
  { label: "Under $1000", min: 0, max: 1000 },
  { label: "$1000 - $5000", min: 1000, max: 5000 },
  { label: "$5000 - $10000", min: 5000, max: 10000 },
  { label: "$10000+", min: 10000, max: 100000 },
];

export default function SearchFilterPanel({ filters, onFilterChange }) {
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    location: true,
    price: true,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCategoryChange = (category) => {
    onFilterChange({
      category: filters.category === category ? "" : category
    });
  };

  const handleLocationChange = (location) => {
    onFilterChange({
      location: filters.location === location ? "" : location
    });
  };

  const handlePriceChange = (min, max) => {
    onFilterChange({
      minPrice: min,
      maxPrice: max
    });
  };

  return (
    <div className="search-filter-panel">
      {/* Category Filter */}
      <div className="filter-section">
        <button
          className="filter-section-header"
          onClick={() => toggleSection("category")}
        >
          <span>Category</span>
          <ChevronDown
            size={18}
            className={`chevron ${expandedSections.category ? "expanded" : ""}`}
          />
        </button>

        {expandedSections.category && (
          <div className="filter-section-content">
            <div className="checkbox-group">
              {CATEGORIES.map(cat => (
                <label key={cat} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.category === cat}
                    onChange={() => handleCategoryChange(cat)}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Location Filter */}
      <div className="filter-section">
        <button
          className="filter-section-header"
          onClick={() => toggleSection("location")}
        >
          <span>Location</span>
          <ChevronDown
            size={18}
            className={`chevron ${expandedSections.location ? "expanded" : ""}`}
          />
        </button>

        {expandedSections.location && (
          <div className="filter-section-content">
            <div className="checkbox-group">
              {LOCATIONS.map(loc => (
                <label key={loc.code} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.location === loc.code}
                    onChange={() => handleLocationChange(loc.code)}
                  />
                  <span>{loc.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Price Filter */}
      <div className="filter-section">
        <button
          className="filter-section-header"
          onClick={() => toggleSection("price")}
        >
          <span>Price Range</span>
          <ChevronDown
            size={18}
            className={`chevron ${expandedSections.price ? "expanded" : ""}`}
          />
        </button>

        {expandedSections.price && (
          <div className="filter-section-content">
            <div className="price-presets">
              {PRICE_PRESETS.map((preset, i) => (
                <button
                  key={i}
                  className={`price-preset ${
                    filters.minPrice === preset.min && filters.maxPrice === preset.max
                      ? "active"
                      : ""
                  }`}
                  onClick={() => handlePriceChange(preset.min, preset.max)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="price-inputs">
              <div className="input-group">
                <label>Min</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={(e) =>
                    onFilterChange({ minPrice: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="input-group">
                <label>Max</label>
                <input
                  type="number"
                  placeholder="100000"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    onFilterChange({ maxPrice: parseInt(e.target.value) || 100000 })
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rating Filter */}
      <div className="filter-section">
        <button
          className="filter-section-header"
          onClick={() => toggleSection("rating")}
        >
          <span>Rating</span>
          <ChevronDown
            size={18}
            className={`chevron ${expandedSections.rating ? "expanded" : ""}`}
          />
        </button>

        {expandedSections.rating && (
          <div className="filter-section-content">
            <div className="checkbox-group">
              {[5, 4, 3, 2, 1].map(rating => (
                <label key={rating} className="checkbox-label">
                  <input type="checkbox" />
                  <span className="stars">
                    {"★".repeat(rating)}
                    <span className="muted">{"☆".repeat(5 - rating)}</span>
                    ({rating} Stars)
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
