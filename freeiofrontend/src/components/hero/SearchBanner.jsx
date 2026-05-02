import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus } from "lucide-react";
import Mega from "@/components/header/Mega";
import "./SearchBanner.css";

const sliderImages = [
  "/images/home/slider-1.png",
  "/images/home/slider-2.png",
  "/images/home/slider-3.png",
];

export default function SearchBanner() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handlePostJob = () => {
    navigate("/register");
  };
  return (
    <div className="search-banner">
      {/* Background Slider */}
      <div className="banner-slider">
        {sliderImages.map((src, index) => (
          <div
            key={index}
            className={`banner-slide ${index === currentSlide ? "active" : ""}`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div className="banner-overlay" />
      </div>

      <div className="banner-container">
        <div className="banner-content">
          <div className="banner-text">
            <h1 className="banner-title">Find & Hire<br />Expert Freelancers</h1>
            <p className="banner-subtitle">
              Work with the best freelance talent from around the world on our secure, flexible and cost-effective platform.
            </p>

            <div className="search-section">
              <form onSubmit={handleSearch} className="search-form">
                <div className="search-with-category">
                  <div className="category-in-search">
                    <Mega staticMenuClass="search-mega" />
                  </div>

                  <div className="search-input-wrapper">
                    <input
                      type="text"
                      placeholder="What skill are you looking for?"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="search-field"
                    />
                    <button type="submit" className="search-submit-btn">
                      <Search size={20} />
                    </button>
                  </div>
                </div>
              </form>

              {/* 🔽 Separator */}
              <div className="section-separator"></div>

              <button
                type="button"
                className="post-job-btn full-width"
                onClick={handlePostJob}
              >
                <Plus size={18} />
                Post a Job - It's Free
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
