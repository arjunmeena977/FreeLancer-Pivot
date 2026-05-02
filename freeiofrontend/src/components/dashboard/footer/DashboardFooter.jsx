import { Link } from "react-router-dom";
import FooterSelect2 from "@/components/footer/FooterSelect2";
import { about, category, support } from "@/data/footer";

export default function DashboardFooter() {
  return (
    <>
      <section className="footer-style1 dashboard_footer pt25 pb-0">
        <div className="container">
          <div className="row">
            <div className="col-sm-6 col-lg-3">
              <div className="link-style1 mb-4 mb-sm-5">
                <h5 className="mb15 text-white">About</h5>
                <div className="link-list">
                  {about.map((item, i) => (
                    <Link key={i} to={item.path}>
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="link-style1 mb-4 mb-sm-5">
                <h5 className="mb15 text-white">Categories</h5>
                <ul className="ps-0">
                  {category.map((item, i) => (
                    <li key={i}>
                      <Link to={item.path}>{item.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="link-style1 mb-4 mb-sm-5">
                <h5 className="mb15 text-white">Support</h5>
                <ul className="ps-0">
                  {support.map((item, i) => (
                    <li key={i}>
                      <Link to={item.path}>{item.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="footer-widget">
                <div className="footer-widget mb-4 mb-sm-5">
                  <div className="mailchimp-widget">
                    <h5 className="title text-white mb20">Subscribe</h5>
                    <div className="mailchimp-style1">
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Your email address"
                      />
                      <button type="submit">Send</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="container white-bdrt1 py-4">
          <div className="row align-items-center">
            <div className="col-md-6">
              <div className="text-center text-lg-start">
                <p className="copyright-text mb-2 mb-md-0 text-white-light ff-heading">
                  © Freelancepivot. {new Date().getFullYear()} . All rights reserved.
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="footer_bottom_right_btns text-center text-lg-end">
                <FooterSelect2 />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
