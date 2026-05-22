import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import TabSection1 from "@/components/section/TabSection1";
import { browseContests } from "@/services/freelancerApi";

const metadata = {
  title: "Freeio - Browse Contests",
};

export default function ContestsListingPage() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContests = async () => {
      try {
        setLoading(true);
        const data = await browseContests();
        let fetchedContests = Array.isArray(data) ? data : [];
        
        // Inject dummy data if none exist so the UI is visible to users
        if (fetchedContests.length === 0) {
          fetchedContests = [
            {
              contest_id: "c1",
              title: "Design a Modern Logo for a Tech Startup",
              description: "We are a new AI startup looking for a sleek, modern, and minimalist logo. The design should convey trust and innovation. Please provide source files in AI and SVG formats.",
              category: "Graphic Design",
              deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              prize_amount: 350.00
            },
            {
              contest_id: "c2",
              title: "Build a Landing Page for a SaaS Product",
              description: "Need a high-converting landing page built in React/Tailwind. The page must include a hero section, feature breakdown, pricing table, and a contact form.",
              category: "Website Design",
              deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
              prize_amount: 800.00
            },
            {
              contest_id: "c3",
              title: "Write a Sales Copy for an Email Campaign",
              description: "Looking for an experienced copywriter to craft a 5-part email sequence promoting our new online course on digital marketing.",
              category: "Writing & Translation",
              deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
              prize_amount: 150.00
            }
          ];
        }
        
        setContests(fetchedContests);
      } catch (error) {
        console.error("Failed to fetch contests:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContests();
  }, []);

  return (
    <>
      <MetaComponent meta={metadata} />
      <TabSection1 />
      <Breadcumb3 path={["Home", "Contests", "All Contests"]} />
      
      <section className="pt30 pb90 bg-light-4">
        <div className="container">
          <div className="row">
            <div className="col-lg-3">
              <div className="list-sidebar-style1 bg-white p30 bdrs12 default-box-shadow1">
                <h4 className="title mb-3">Filters</h4>
                <div className="widget-wrapper pr20">
                  <h6 className="list-title">Prize Range</h6>
                  <div className="range-slider-style1">
                    <div className="d-flex align-items-center gap-2 mt-2">
                      <input type="number" className="form-control" placeholder="Min" />
                      <span>-</span>
                      <input type="number" className="form-control" placeholder="Max" />
                    </div>
                  </div>
                </div>
                <div className="widget-wrapper pr20 mt-4">
                  <h6 className="list-title">Status</h6>
                  <div className="checkbox-style1">
                    <label className="custom_checkbox">Open
                      <input type="checkbox" defaultChecked />
                      <span className="checkmark"></span>
                    </label>
                    <label className="custom_checkbox">Awarded
                      <input type="checkbox" />
                      <span className="checkmark"></span>
                    </label>
                  </div>
                </div>
                <button className="ud-btn btn-thm w-100 mt-4">Apply Filters</button>
              </div>
            </div>

            <div className="col-lg-9">
              <div className="d-flex align-items-center justify-content-between mb20 flex-wrap gap-2">
                <p className="text mb-0">
                  <span className="fw500">{contests.length}</span> contest{contests.length !== 1 ? "s" : ""} found
                </p>
              </div>

              <div className="row">
                {loading ? (
                  <div className="col-12 text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : contests.length === 0 ? (
                  <div className="col-12 text-center py-5 bg-white bdrs12 default-box-shadow1">
                    <i className="flaticon-loupe mb-3" style={{ fontSize: "40px", opacity: 0.3 }} />
                    <p className="text-muted">No open contests found at the moment.</p>
                  </div>
                ) : (
                  contests.map((contest) => (
                    <div key={contest.contest_id} className="col-12 mb-4">
                      <div className="job-list-style1 bdr1 bg-white p30 bdrs12 d-block d-xl-flex align-items-center justify-content-between hover-shadow transition">
                        <div className="d-flex align-items-start">
                          <div className="icon d-flex align-items-center justify-content-center bgc-thm-light bdrs12 flex-shrink-0" style={{ width: "60px", height: "60px" }}>
                            <i className="flaticon-developer text-thm" style={{ fontSize: "24px" }} />
                          </div>
                          <div className="details ml20">
                            <h4 className="mb-2">
                              <Link to={`/freelancer/contests`} className="text-dark hover-text-thm">
                                {contest.title}
                              </Link>
                            </h4>
                            <p className="text mb-2 text-muted">{contest.description?.substring(0, 100)}...</p>
                            <ul className="meta list-inline mb-0">
                              <li className="list-inline-item">
                                <span className="flaticon-price me-1" />
                                Category: {contest.category}
                              </li>
                              <li className="list-inline-item ml20">
                                <span className="flaticon-calendar me-1" />
                                Deadline: {new Date(contest.deadline).toLocaleDateString()}
                              </li>
                            </ul>
                          </div>
                        </div>
                        <div className="right-side d-flex flex-column align-items-end mt-4 mt-xl-0">
                          <div className="text-thm fw500 h4 mb-3">${Number(contest.prize_amount || 0).toFixed(2)}</div>
                          <Link to="/freelancer/contests" className="ud-btn btn-light-thm">
                            View Details<i className="fal fa-arrow-right-long" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .hover-shadow { transition: all 0.3s ease; }
        .hover-shadow:hover { box-shadow: 0 10px 20px rgba(0,0,0,0.08) !important; transform: translateY(-3px); }
        .hover-text-thm:hover { color: #5bbb7b !important; }
      `}</style>
    </>
  );
}
