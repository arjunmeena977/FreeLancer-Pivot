import { useState, useEffect } from "react";
import TrendingServiceCard1 from "../card/TrendingServiceCard1";
import { product1 } from "@/data/product";
import { Link } from "react-router-dom";

export default function TrendingService1() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slidesPerView, setSlidesPerView] = useState(4);

  // Responsive slides per view
  useEffect(() => {
    const updateSlides = () => {
      const width = window.innerWidth;
      if (width < 768) setSlidesPerView(1);
      else if (width < 992) setSlidesPerView(2);
      else if (width < 1200) setSlidesPerView(3);
      else setSlidesPerView(4);
    };

    updateSlides();
    window.addEventListener("resize", updateSlides);
    return () => window.removeEventListener("resize", updateSlides);
  }, []);

  const maxIndex = product1.length - slidesPerView;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? maxIndex : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? 0 : prev - 1));
  };

  return (
    <section className="pb90 pb30-md bgc-thm3">
      <div className="container">

        {/* Header */}
        <div className="row align-items-center">
          <div className="col-lg-9">
            <h2 className="title">Trending Services</h2>
            <p className="paragraph">
              Most viewed and all-time top-selling services
            </p>
          </div>
          <div className="col-lg-3 text-lg-end">
            <Link className="ud-btn2" to="/service-1">
              All Categories <i className="fal fa-arrow-right-long" />
            </Link>
          </div>
        </div>

        {/* Slider */}
        {/* <div className="slider-wrapper">
          <button className="nav-btn prev" onClick={prevSlide}>
            ‹
          </button>

          <div className="slider-viewport">
            <div
              className="slider-track"
              style={{
                transform: `translateX(-${currentIndex * (100 / slidesPerView)}%)`,
              }}
            >
              {product1.slice(0, 6).map((item, i) => (
                <div
                  key={i}
                  className="slide"
                  style={{ width: `${100 / slidesPerView}%` }}
                >
                  <TrendingServiceCard1 data={item} />
                </div>
              ))}
            </div>
          </div>

          <button className="nav-btn next" onClick={nextSlide}>
            ›
          </button>
        </div> */}
      </div>
    </section>
  );
}
