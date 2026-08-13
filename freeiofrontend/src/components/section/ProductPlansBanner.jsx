import React from 'react';

export default function ProductPlansBanner({ onUpgradeClick }) {
  const handleScrollToPlans = () => {
    if (onUpgradeClick) {
      onUpgradeClick();
      return;
    }
    const plansElem =
      document.getElementById('pricing-plans-grid') ||
      document.querySelector('.pricing_packages_top') ||
      document.querySelector('.our-pricing') ||
      document.querySelector('.dashboard__content');
    if (plansElem) {
      plansElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className="product-plans-banner-wrapper mb-4 overflow-hidden rounded-3 shadow-sm position-relative cursor-pointer"
      style={{ maxWidth: 960, margin: '0 auto' }}
      onClick={handleScrollToPlans}
      title="Click to view membership plans and save 25%"
    >
      <style>{`
        .product-plans-banner-wrapper {
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          border: 1px solid rgba(0, 112, 224, 0.15);
        }
        .product-plans-banner-wrapper:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(5, 29, 66, 0.15) !important;
        }

        .banner-img-stage {
          width: 100%;
          height: auto;
          display: block;
          user-select: none;
        }

        /* Interactive Upgrade Button Hotspot on Bottom-Right */
        .banner-upgrade-hotspot {
          position: absolute;
          bottom: 2.2%;
          right: 1.5%;
          width: 25.5%;
          height: 10.5%;
          cursor: pointer;
          border-radius: 6px;
          z-index: 10;
          transition: background-color 0.2s ease, opacity 0.2s ease;
        }
        .banner-upgrade-hotspot:hover {
          background-color: rgba(255, 255, 255, 0.12);
        }
      `}</style>

      <div className="position-relative">
        <img
          src="/images/background/product-plans-banner-bg.jpg?v=4"
          alt="10,000 Subscribers Special Offer - 25% Off On All Monthly & Yearly Plans | FreelancePivot"
          className="banner-img-stage"
          loading="eager"
        />

        {/* Hotspot click target over bottom right upgrade button */}
        <div
          className="banner-upgrade-hotspot"
          onClick={(e) => {
            e.stopPropagation();
            handleScrollToPlans();
          }}
          aria-label="UPGRADE NOW & SAVE 25%"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleScrollToPlans();
            }
          }}
        />
      </div>
    </div>
  );
}

