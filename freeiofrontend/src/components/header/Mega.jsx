import { Link } from "react-router-dom";
import { buildCategoryDetailsPath } from "@/utils/categoryDetails";

const topCategories = [
  { title: "Development & IT", icon: "flaticon-developer" },
  { title: "Design & Creative", icon: "flaticon-web-design-1" },
  { title: "Digital Marketing", icon: "flaticon-digital-marketing" },
  { title: "Writing & Translation", icon: "flaticon-translator" },
  { title: "Music & Audio", icon: "flaticon-microphone" },
  { title: "Video & Animation", icon: "flaticon-video-file" },
  { title: "Engineering & Architecture", icon: "flaticon-ruler" },
  { title: "Finance & Accounting", icon: "flaticon-goal" },
];

const detailColumns = [
  [
    {
      section: "Web & App Design",
      items: [
        "Website Design",
        "App Design",
        "UX Design",
        "Landing Page Design",
        "Icon Design",
      ],
    },
    {
      section: "Marketing Design",
      items: ["Social Media Design", "Email Design", "Web Banners", "Signage Design"],
    },
  ],
  [
    {
      section: "Art & Illustration",
      items: [
        "Illustration",
        "NFT Art",
        "Pattern Design",
        "Portraits & Caricatures",
        "Cartoons & Comics",
        "Tattoo Design",
        "Storyboards",
      ],
    },
    {
      section: "Gaming",
      items: ["Game Art", "Graphics for Streamers", "Twitch Store"],
    },
  ],
  [
    {
      section: "Visual Design",
      items: [
        "Image Editing",
        "Presentation Design",
        "Infographic Design",
        "Vector Tracing",
        "Resume Design",
      ],
    },
    {
      section: "Print Design",
      items: [
        "T-Shirts & Merchandise",
        "Flyer Design",
        "Brochure Design",
        "Poster Design",
        "Catalog Design",
      ],
    },
  ],
];

const getCategoryPath = (categoryTitle, section, detail) =>
  buildCategoryDetailsPath({
    category: categoryTitle,
    section,
    detail,
  });

export default function Mega({ staticMenuClass }) {
  return (
    <>
      <div id="mega-menu">
        <a
          className={`btn-mega fw500 ${
            staticMenuClass ? staticMenuClass : ""
          } `}
        >
          <span
            className={`pl30 pl10-xl pr5 fz15 vam flaticon-menu ${
              staticMenuClass ? staticMenuClass : ""
            } `}
          />
          Categories
        </a>
        <ul className="menu ps-0">
          {topCategories.map((category) => (
            <li key={category.title}>
              <Link className="dropdown" to={getCategoryPath(category.title)}>
                <span className={`menu-icn ${category.icon}`} />
                <span className="menu-title">{category.title}</span>
              </Link>
              <div className="drop-menu d-flex justify-content-between">
                {detailColumns.map((column, columnIndex) => (
                  <div key={`${category.title}-${columnIndex}`} className="one-third">
                    {column.map((group, groupIndex) => (
                      <div key={`${category.title}-${group.section}`}>
                        <div className="h6 cat-title">{group.section}</div>
                        <ul
                          className={`ps-0 ${
                            groupIndex === column.length - 1 ? "mb-0" : "mb40"
                          }`}
                        >
                          {group.items.map((item) => (
                            <li key={`${category.title}-${group.section}-${item}`}>
                              <Link
                                to={getCategoryPath(category.title, group.section, item)}
                              >
                                {item}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
