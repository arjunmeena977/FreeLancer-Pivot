import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Filter, X, MapPin, Star, Briefcase } from "lucide-react";
import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import MetaComponent from "@/components/common/MetaComponent";
import SearchFilterPanel from "@/components/search/SearchFilterPanel";
import SearchResultsGrid from "@/components/search/SearchResultsGrid";
import "./SearchPage.css";

const API_URL = import.meta.env.VITE_API_BASE_URL || "https://Freeio.com/api";

const metadata = {
  title: "Search Results | Freeio",
  description: "Find freelancers, projects, and services",
};

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";

  const [results, setResults] = useState({
    freelancers: [],
    projects: [],
    services: [],
    total: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    category: "",
    location: "",
    minPrice: 0,
    maxPrice: 100000,
    sort: "relevance",
  });

  useEffect(() => {
    if (query) {
      fetchResults();
    }
  }, [query, filters, activeTab]);

  const fetchResults = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const type = activeTab === "all" ? "all" : activeTab;
      const response = await axios.get(`${API_URL}/search`, {
        params: {
          q: query,
          type: type,
          ...filters,
          limit: 20,
        }
      });

      if (response.data.success) {
        setResults(response.data.data);
      } else {
        setResults({ freelancers: [], projects: [], services: [], total: 0 });
      }
    } catch (error) {
      console.error("Error fetching results:", error);
      setResults({ freelancers: [], projects: [], services: [], total: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleClearFilters = () => {
    setFilters({
      category: "",
      location: "",
      minPrice: 0,
      maxPrice: 100000,
      sort: "relevance",
    });
  };

  const getTotalCount = () => {
    if (activeTab === "all") {
      return results.total;
    }
    return results[`${activeTab}s`]?.length || 0;
  };

  const getDisplayResults = () => {
    if (activeTab === "all") {
      return {
        freelancers: results.freelancers || [],
        projects: results.projects || [],
        services: results.services || [],
      };
    }
    return {
      [activeTab === "freelancer" ? "freelancers" : activeTab === "project" ? "projects" : "services"]: 
        results[`${activeTab}s`] || [],
    };
  };

  const hasActiveFilters = () => {
    return filters.category || filters.location || filters.minPrice > 0 || filters.maxPrice < 100000;
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      
      {/* Header */}
      <div className="search-page-header">
        <div className="container">
          <Breadcumb3 path={["Home", "Search Results"]} />
          <h1 className="search-page-title">
            Search Results for <span>"{query}"</span>
          </h1>
          <p className="search-page-subtitle">
            Found <strong>{getTotalCount()}</strong> result{getTotalCount() !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <section className="search-page-section">
        <div className="container">
          <div className="search-page-layout">
            {/* Sidebar */}
            <aside className={`search-sidebar ${showFilters ? 'show' : ''}`}>
              <div className="sidebar-header">
                <h3>Filters</h3>
                <button 
                  className="close-sidebar-btn"
                  onClick={() => setShowFilters(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <SearchFilterPanel
                filters={filters}
                onFilterChange={handleFilterChange}
              />

              {hasActiveFilters() && (
                <button className="clear-filters-btn" onClick={handleFilterChange}>
                  <X size={16} /> Clear All Filters
                </button>
              )}

              {/* Sidebar Footer Info */}
              <div className="sidebar-footer">
                <div className="info-card">
                  <h4>Need Help?</h4>
                  <p>Our support team is ready to assist you in finding the right professional.</p>
                  <a href="/contact" className="link-btn">Contact Support →</a>
                </div>
              </div>
            </aside>

            {/* Results Area */}
            <div className="search-results-area">
              {/* Top Bar */}
              <div className="results-top-bar">
                <button 
                  className="filter-toggle-btn"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter size={18} /> Filters
                </button>

                <div className="tabs">
                  <button
                    className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
                    onClick={() => setActiveTab("all")}
                  >
                    All Results
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "freelancer" ? "active" : ""}`}
                    onClick={() => setActiveTab("freelancer")}
                  >
                    Freelancers
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "project" ? "active" : ""}`}
                    onClick={() => setActiveTab("project")}
                  >
                    Projects
                  </button>
                  <button
                    className={`tab-btn ${activeTab === "service" ? "active" : ""}`}
                    onClick={() => setActiveTab("service")}
                  >
                    Services
                  </button>
                </div>

                <select 
                  className="sort-select"
                  value={filters.sort}
                  onChange={(e) => handleFilterChange({ sort: e.target.value })}
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>

              {/* Results Grid */}
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p>Searching...</p>
                </div>
              ) : getTotalCount() === 0 ? (
                <div className="no-results">
                  <div className="no-results-icon">
                    <Briefcase size={48} />
                  </div>
                  <h3>No results found</h3>
                  <p>Try adjusting your search terms or filters</p>
                  <div className="suggestions">
                    <p>Popular searches:</p>
                    <div className="suggestion-links">
                      <a href="/search?q=web development">Web Development</a>
                      <a href="/search?q=graphic design">Graphic Design</a>
                      <a href="/search?q=mobile apps">Mobile Apps</a>
                      <a href="/search?q=content writing">Content Writing</a>
                    </div>
                  </div>
                </div>
              ) : (
                <SearchResultsGrid
                  results={getDisplayResults()}
                  activeTab={activeTab}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Overlay for mobile */}
      {showFilters && (
        <div 
          className="search-page-overlay"
          onClick={() => setShowFilters(false)}
        ></div>
      )}
    </>
  );
}
