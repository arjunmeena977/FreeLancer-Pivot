import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";

import Navigation from "./Navigation";
import useStickyMenu from "@/hook/useStickyMenu";
import MobileNavigation1 from "./MobileNavigation1";
import LanguageSelector from "./LanguageSelector";

export default function Header1() {
  const sticky = useStickyMenu(50);
  const { pathname } = useLocation();
  const isHomePage = pathname === "/" || pathname === "/home-1";

  return (
    <>
      <LanguageSelector />
      <header
        className={`header-nav nav-homepage-style freelancer-menu stricky main-menu animated ${isHomePage ? "home-header" : ""} ${
          sticky ? "slideInDown stricky-fixed" : "slideIn"
        }`}
      >
        <nav className="posr">
          <div className="container-fluid posr menu_bdrt1 px30">
            <div className="row align-items-center justify-content-between">
              <div className="col-auto px-0">
                <div className="d-flex align-items-center freelancer-menu-left">
                  <div className="logos freelancer-logo-wrap">
                    <Link className="header-logo logo1" to="/">
                      <img
                        src="/images/freelancepivot-logo.png"
                        alt="freelancepivot Logo"
                        style={{ height: "38px", width: "auto" }}
                      />
                    </Link>
                  </div>
                  <Navigation className="freelancer-nav" />
                </div>
              </div>
              <div className="col-auto px-0">
                <div className="d-flex align-items-center freelancer-menu-actions">
                  <Link
                    className={`login-info freelancer-login-link ${
                      pathname === "/login" ? "ui-active" : ""
                    }`}
                    to="/login"
                  >
                    Log In
                  </Link>
                  <Link
                    className={`login-info freelancer-signup-link ${
                      pathname === "/register" ? "ui-active" : ""
                    }`}
                    to="/register"
                  >
                    Sign Up
                  </Link>
                  <Link className="ud-btn freelancer-post-btn" to="/post-a-project">
                    Post a Project
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>
      <MobileNavigation1 />
    </>
  );
}
