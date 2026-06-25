import navigation from "@/data/navigation";
import { isActiveNavigation } from "@/utils/isActiveNavigation";

import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";

export default function Navigation({ id, className = "" }) {
  const location = useLocation();
  const { pathname } = location;
  const normalizedPath = pathname.replace(/\/\d+$/, "");
  const isPathActive = (path) => path === pathname || path === normalizedPath;
  const mergedClassName = [
    "ace-responsive-menu",
    "ui-navigation",
    pathname == "/home-3" || pathname == "/home-4" || pathname == "/home-10"
      ? "menu-without-paddingy"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const renderFindWorkMegaMenu = (megaMenu) => (
    <ul className={`sub-menu find-work-mega-menu mega-menu-${megaMenu.type || "default"}`}>
      <li className="find-work-mega-wrapper">
        <div className="find-work-mega-shell">
          <div className="find-work-mega-left">
            {megaMenu.leftItems?.map((entry) => (
              <Link
                key={entry.id}
                to={entry.path}
                onClick={() => {
                  if (document.activeElement) document.activeElement.blur();
                }}
                className={`find-work-option ${entry.featured ? "is-featured" : ""} ${
                  isPathActive(entry.path) ? "is-active" : ""
                }`}
              >
                <span className={`find-work-option-icon ${entry.icon || "flaticon-loupe"}`} />
                <span className="find-work-option-copy">
                  <span className="find-work-option-title">{entry.title}</span>
                  <span className="find-work-option-desc">{entry.description}</span>
                </span>
                <span className="find-work-option-arrow">
                  <i className="fas fa-angle-right" />
                </span>
              </Link>
            ))}
          </div>
          <div className="find-work-mega-right">
            <div className="find-work-card-grid">
              {megaMenu.cards?.map((card) => (
                <Link 
                  key={card.id} 
                  to={card.path} 
                  className="find-work-card"
                  onClick={() => {
                    if (document.activeElement) document.activeElement.blur();
                  }}
                >
                  <span
                    className="find-work-card-image"
                    style={{ backgroundImage: `url(${card.image})` }}
                  />
                  <span className="find-work-card-title">{card.title}</span>
                </Link>
              ))}
            </div>
            <div className="find-work-mega-footer">
              <span className="find-work-mega-footer-title">
                {megaMenu.popularLabel || "Other popular jobs"}
              </span>
              <Link 
                to={megaMenu.viewMorePath || "/job-2"} 
                className="find-work-view-more"
                onClick={() => {
                  if (document.activeElement) document.activeElement.blur();
                }}
              >
                {megaMenu.viewMoreLabel || "View more"} <i className="fas fa-angle-right" />
              </Link>
            </div>
          </div>
        </div>
      </li>
    </ul>
  );

  return (
    <>
      <ul key={location.key} id={id} className={mergedClassName}>
        {navigation.map((item, i) => (
          <li
            key={i}
            className={`visible_list menu-active ${
              item.megaMenu?.type ? `${item.megaMenu.type}-menu-item mega-menu-item` : ""
            }`}
          >
            {item.children?.length ? (
              <a
                className={`list-item  ${
                  isActiveNavigation(pathname, item) ? "ui-active" : ""
                }`}
                role="button"
                aria-haspopup="true"
                aria-expanded={isActiveNavigation(pathname, item)}
              >
                <span className="title">{item.name}</span>{" "}
                {item.children && <span className="arrow "></span>}
              </a>
            ) : (
              <Link
                to={item.path}
                onClick={() => {
                  if (document.activeElement) document.activeElement.blur();
                }}
                className={`list-item
                                ${isPathActive(item.path) ? "ui-active" : ""}`}
              >
                <span className="title">{item.name}</span>
              </Link>
            )}

            {item.children &&
              (item.megaMenu ? (
                renderFindWorkMegaMenu(item.megaMenu)
              ) : (
                <ul className="sub-menu">
                  {item.children?.map((item2, i2) => (
                    <li
                      key={i2}
                      className={`menu-active ${
                        isActiveNavigation(pathname, item2) || item2.path === pathname
                          ? "ui-child-active"
                          : ""
                      }`}
                    >
                      {item2.children ? (
                        <a>
                          <span className="title">{item2.name}</span>
                          {item2.children && <span className="arrow "></span>}
                        </a>
                      ) : (
                        <Link 
                          to={item2.path}
                          onClick={() => {
                            if (document.activeElement) document.activeElement.blur();
                          }}
                        >
                          <span className="title">{item2.name}</span>
                        </Link>
                      )}

                      {item2.children && (
                        <ul className="sub-menu">
                          {item2.children?.map((item3, i3) => (
                            <li
                              key={i3}
                              className={
                                item3.path === pathname ||
                                item3.path === pathname.replace(/\/\d+$/, "")
                                  ? "ui-child-active"
                                  : ""
                              }
                            >
                              <Link 
                                to={item3.path}
                                onClick={() => {
                                  if (document.activeElement) document.activeElement.blur();
                                }}
                              >
                                {item3.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
          </li>
        ))}
      </ul>
    </>
  );
}
