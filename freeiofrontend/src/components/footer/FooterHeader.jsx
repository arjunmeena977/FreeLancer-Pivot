import { Link } from "react-router-dom";
import FooterSocial from "./FooterSocial";

const links = [
  { id: 1, name: "Terms of Service", path: "/terms" },
  { id: 2, name: "Privacy Policy", path: "/privacy-policy" },
];

export default function FooterHeader() {
  return (
    <>
      <div className="row bb-white-light pb10 mb60">
        <div className="col-md-7">
          <div className="d-flex align-items-center mb-3 mb-md-0">
            <Link to="/" className="me-4">
              <img src="/images/freelancepivot-logo.png" alt="Freeio" style={{height: '45px', width: 'auto', opacity: 0.8}} />
            </Link>
            <div className="d-block text-center text-md-start justify-content-center justify-content-md-start d-md-flex align-items-center">
              {links.map((item, i) => (
                <Link
                  key={i}
                  className="fz17 fw500 mr15-md mr30 text-white"
                  to={item.path}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="col-md-5">
          <FooterSocial />
        </div>
      </div>
    </>
  );
}
