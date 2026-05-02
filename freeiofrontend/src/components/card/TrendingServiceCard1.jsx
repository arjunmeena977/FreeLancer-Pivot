import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import PropTypes from "prop-types";

const PLACEHOLDER_IMG = "/images/placeholder.png";
const PLACEHOLDER_AVATAR = "/images/avatar-placeholder.png";

export default function TrendingServiceCard1({ data }) {
  const [isFavActive, setFavActive] = useState(false);
  const { pathname } = useLocation();

  // Early return if data is completely missing (optional: render skeleton)
  if (!data) {
    return null; // or return a small skeleton/placeholder card
  }

  // Safe reads with defaults
  const imgSrc = data?.img || PLACEHOLDER_IMG;
  const title = String(data?.title || "");
  const shortTitle = title.length > 40 ? title.slice(0, 40) + "..." : title;
  const category = data?.category || "";
  const rating = data?.rating ?? "0";
  const review = data?.review ?? "0";
  const authorImg = data?.author?.img || PLACEHOLDER_AVATAR;
  const authorName = data?.author?.name || "Unknown";
  const price = data?.price ?? "—";
  const id = data?.id ?? "";

  return (
    <div
      className={`listing-style1 ${
        pathname === "/home-4" ? "default-box-shadow1 bdrs8" : ""
      } ${pathname === "/home-6" ? "default-box-shadow1 border-0" : ""} ${
        pathname === "/home-9" ? "border-0 default-box-shadow1 bdrs16" : ""
      } ${pathname === "/home-10" ? "bdrs16" : ""} ${
        pathname === "/home-17" ? "bdrs16" : ""
      } ${pathname === "/home-15" ? "bdrs16" : ""} ${
        pathname === "/home-12" ? "bdrs16" : ""
      } ${pathname === "/home-5" ? "style4 default-box-shadow1 mb60" : ""} ${
        pathname === "/home-18" ? "style4 default-box-shadow1 mb60" : ""
      } ${pathname === "/home-19" ? "style4 default-box-shadow1 mb60" : ""} ${
        pathname === "/home-8" ? "style5" : ""
      }`}
    >
      <div className="list-thumb">
        <img
          className="w-100 h-100 object-fit-cover"
          src={imgSrc}
          alt={shortTitle || "thumbnail"}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER_IMG;
          }}
        />
        <button
          type="button"
          onClick={() => setFavActive((s) => !s)}
          className={`listing-fav fz12 ${isFavActive ? "ui-fav-active" : ""}`}
          aria-pressed={isFavActive}
        >
          <span className="far fa-heart" />
        </button>
      </div>

      <div className={`list-content ${pathname === "/home-8" ? "px-0" : ""}`}>
        <p className="list-text body-color fz14 mb-1">{category}</p>

        <h5 className="list-title">
          <Link to={id ? `/service-single/${id}` : "#"}>{shortTitle}</Link>
        </h5>

        <div className="review-meta d-flex align-items-center">
          <i className="fas fa-star fz10 review-color me-2" />
          <p className="mb-0 body-color fz14">
            <span className="dark-color me-2">{rating}</span>
            {review} reviews
          </p>
        </div>

        <hr className="my-2" />

        <div className="list-meta d-flex justify-content-between align-items-center mt15">
          <a className="d-flex" href="#">
            <span className="position-relative mr10">
              <img
                className="rounded-circle wa"
                src={authorImg}
                alt={authorName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = PLACEHOLDER_AVATAR;
                }}
              />
              <span className="online-badges" />
            </span>
            <span className="fz14">{authorName}</span>
          </a>

          <div className="budget">
            <p className="mb-0 body-color">
              Starting at
              <span className="fz17 fw500 dark-color ms-1">
                ${price}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

TrendingServiceCard1.propTypes = {
  data: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    img: PropTypes.string,
    title: PropTypes.string,
    category: PropTypes.string,
    rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    review: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    author: PropTypes.shape({
      img: PropTypes.string,
      name: PropTypes.string,
    }),
  }),
};
