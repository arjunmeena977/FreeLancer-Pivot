import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { buildCategoryDetailsPath } from "@/utils/categoryDetails";

export default function BrowserCategoryCard1({ data }) {
  const { pathname } = useLocation();
  const categoryPath = buildCategoryDetailsPath({ category: data.title });

  return (
    <>
      <div
        className={`iconbox-style1 ${
          pathname === "/home-8" || pathname === "/help" ? "bdr1" : ""
        }`}
      >
        <div className="icon">
          <span className={data.icon} />
        </div>
        <div className="details mt20">
          <p className="text mb5">{data.skill} skills</p>
          <h4 className="title">
            <Link to={categoryPath}>{data.title}</Link>
          </h4>
          <p className="mb-0">{data.brif} </p>
        </div>
      </div>
    </>
  );
}
