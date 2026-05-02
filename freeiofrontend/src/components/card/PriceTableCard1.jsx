import priceStore from "@/store/priceStore";
import { useLocation, useNavigate } from "react-router-dom";

const PLAN_FEATURE_ROWS = {
  free:      { priority_listing: false, featured_bids: false, quick_support: false, highlight_in_search: false, top_ranking: false, exclusive_badge: false },
  starter:   { priority_listing: true,  featured_bids: false, quick_support: false, highlight_in_search: false, top_ranking: false, exclusive_badge: false },
  pro:       { priority_listing: true,  featured_bids: true,  quick_support: true,  highlight_in_search: false, top_ranking: false, exclusive_badge: false },
  elite:     { priority_listing: true,  featured_bids: true,  quick_support: true,  highlight_in_search: true,  top_ranking: false, exclusive_badge: false },
  unlimited: { priority_listing: true,  featured_bids: true,  quick_support: true,  highlight_in_search: true,  top_ranking: true,  exclusive_badge: true  },
};

const FEATURE_LABELS = {
  priority_listing:    'Priority Listing',
  featured_bids:       'Featured Bids',
  quick_support:       'Quick Support',
  highlight_in_search: 'Highlight in Search',
  top_ranking:         'Top-tier Ranking',
  exclusive_badge:     'Exclusive Badge',
};

export default function PriceTableCard1({ data }) {
  const price = priceStore((state) => state.plan);

  const { pathname } = useLocation();
  const navigate = useNavigate();

  const planType = data.planType || 'free';
  const features = PLAN_FEATURE_ROWS[planType] || PLAN_FEATURE_ROWS.free;

  const handleBuyNow = () => {
    const billingCycle = price === "1y" ? "yearly" : "monthly";
    const selectedPrice = price === "1y" ? data.yearlyPrice : data.monthlyPrice;
    const planPayload = {
      id: data.id,
      name: data.plan,
      planType,
      billingCycle,
      price: selectedPrice,
    };

    localStorage.setItem("selected_pricing_plan", JSON.stringify(planPayload));

    const accessToken = localStorage.getItem("access_token");
    if (!accessToken) {
      localStorage.setItem("post_login_redirect", "/payment-verification");
      navigate("/login");
      return;
    }

    navigate("/payment-verification");
  };

  const displayPrice = price === "1y" ? data.yearlyPrice : data.monthlyPrice;
  const billingLabel = price === "1y" ? "/ year" : "/ month";

  return (
    <>
      <div
        className={`pricing_packages text-center bdrs16 ${
          data.isActive ? "active" : ""
        } ${pathname === "/home-10" ? "overflow-hidden" : "at-home2"}`}
      >
        <div className="heading mb10">
          <h1 className={`text${data.isActive ? "1" : "2"}`}>
            {displayPrice === 0 ? (
              <span>Free</span>
            ) : (
              <>
                ${displayPrice} <small>{billingLabel}</small>
              </>
            )}
          </h1>
          <h4 className="package_title mt-2">{data.plan}</h4>
        </div>
        <div className="details">
          <p className="text mb15" style={{ fontSize: '0.88rem' }}>
            <strong>{(data.monthlyBids || 0).toLocaleString()}</strong> bids / month
            {price === "1y" && data.monthlyPrice > 0 && (
              <span className="text-success ms-1" style={{ fontSize: '0.78rem' }}>(Save 20%)</span>
            )}
          </p>
          <p className="text mb20" style={{ fontSize: '0.82rem', color: '#777' }}>{data.benefits}</p>
          <div className="pricing-list mb40">
            <ul className="px-0">
              {Object.entries(features).map(([key, val]) => (
                <li
                  key={key}
                  style={{ color: val ? undefined : '#bbb', textDecoration: val ? 'none' : 'line-through' }}
                >
                  {FEATURE_LABELS[key]}
                </li>
              ))}
            </ul>
          </div>
          <div className="d-grid">
            <button
              type="button"
              className={`ud-btn ${
                pathname === "/home-10" ? "btn-dark-border" : "btn-light-thm"
              }`}
              onClick={handleBuyNow}
            >
              {data.monthlyPrice === 0 ? 'Get Started Free' : 'Get Started'}
              <i className="fal fa-arrow-right-long" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
