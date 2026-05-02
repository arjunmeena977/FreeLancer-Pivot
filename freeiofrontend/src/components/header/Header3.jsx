import { Link } from "react-router-dom";
import MobileNavigation2 from "./MobileNavigation2";
import Navigation from "./Navigation";

import { useLocation } from "react-router-dom";

export default function Header3() {
  const { pathname } = useLocation();
  return (
    <>
      <header className="header-nav nav-innerpage-style freelancer-menu main-menu">
        <nav className="posr">
          <div className="container-fluid posr menu_bdrt1">
            <div className="row align-items-center justify-content-between">
              <div className="col-auto px-0">
                <div className="d-flex align-items-center freelancer-menu-left">
                  <Link className="header-logo freelancer-logo-wrap" to="/">
                    <img
                      className="w-20 h-20 object-fit-contain"
                      src="/images/freelancepivot-logo.png"
                      alt="Freeio Logo"
                      style={{ height: "34px", width: "auto", opacity: 0.9 }}
                    />
                  </Link>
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
      <MobileNavigation2 />
    </>
  );
}
