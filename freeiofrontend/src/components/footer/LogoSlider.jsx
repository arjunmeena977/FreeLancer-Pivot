import { useState, useEffect } from "react";
import "./logoSlider.css";

export default function LogoSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const logos = [
    { id: 1, name: "Tech Company 1", image: "/images/logo-1.png" },
    { id: 2, name: "Tech Company 2", image: "/images/logo-2.png" },
    { id: 3, name: "Tech Company 3", image: "/images/logo-3.png" },
    { id: 4, name: "Tech Company 4", image: "/images/logo-4.png" },
    { id: 5, name: "Tech Company 5", image: "/images/logo-5.png" },
    { id: 6, name: "Tech Company 6", image: "/images/logo-6.png" },
    { id: 7, name: "Tech Company 7", image: "/images/logo-7.png" },
    { id: 8, name: "Tech Company 8", image: "/images/logo-8.png" },
  ];

  const logosPerSlide = window.innerWidth > 1024 ? 4 : window.innerWidth > 768 ? 3 : 2;
  const totalSlides = Math.ceil(logos.length / logosPerSlide);

  useEffect(() => {
    if (!autoPlay) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 4000);

    return () => clearInterval(timer);
  }, [autoPlay, totalSlides]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
    setAutoPlay(false);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    setAutoPlay(false);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
    setAutoPlay(false);
  };

  const startIndex = currentIndex * logosPerSlide;
  const visibleLogos = logos.slice(startIndex, startIndex + logosPerSlide);

  return (
    <div className="logo-slider-container">
      <h4 className="slider-title">Trusted by Companies Worldwide</h4>
      
      <div className="logo-slider-wrapper">
        <button className="slider-arrow prev-arrow" onClick={prevSlide} title="Previous">
          <span>&#10094;</span>
        </button>

        <div className="logo-slider">
          <div className="slider-track">
            {visibleLogos.map((logo) => (
              <div key={logo.id} className="logo-slide">
                <div className="logo-item">
                  <img src={logo.image} alt={logo.name} title={logo.name} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="slider-arrow next-arrow" onClick={nextSlide} title="Next">
          <span>&#10095;</span>
        </button>
      </div>

      <div className="slider-dots">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <button
            key={index}
            className={`dot ${index === currentIndex ? "active" : ""}`}
            onClick={() => goToSlide(index)}
            title={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
