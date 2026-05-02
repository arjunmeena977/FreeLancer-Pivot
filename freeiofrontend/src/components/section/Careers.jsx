import { useState } from "react";

const tabs = [
  "Why freelancepivot",
  "Open Roles",
  "How We Hire",
  "Work Culture",
  "Benefits & Growth",
];

export default function Careers() {
  const [currentTab, setCurrentTab] = useState("Why Freeio");

  const renderContent = () => {
    switch (currentTab) {
      case "Why Freeio":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Our Mission</h4>
              <p className="text fz15">
                Freeio is building the future of freelancing by helping
                professionals pivot their skills into sustainable careers. We
                empower freelancers and businesses through smart tools,
                transparency, and opportunity.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Impact-Driven Work</h4>
              <p className="text fz15">
                Every role at Freeio directly impacts how people work,
                earn, and grow globally. Your work will help shape meaningful
                careers.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Remote-First Team</h4>
              <p className="text fz15">
                We are a remote-first company with team members across multiple
                regions, promoting flexibility and work-life balance.
              </p>
            </div>
          </>
        );

      case "Open Roles":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Engineering</h4>
              <p className="text fz15">
                Frontend Developers, Backend Engineers, Full Stack Developers,
                and DevOps professionals passionate about scalable platforms.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Product & Design</h4>
              <p className="text fz15">
                UI/UX Designers, Product Managers, and Researchers focused on
                building intuitive freelance experiences.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Marketing & Operations</h4>
              <p className="text fz15">
                Growth marketers, content strategists, community managers, and
                operations specialists.
              </p>
            </div>
          </>
        );

      case "How We Hire":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Application Review</h4>
              <p className="text fz15">
                Our team reviews applications based on skills, experience, and
                alignment with Freeio values.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Interview Process</h4>
              <p className="text fz15">
                Candidates typically go through an initial call, skills
                assessment, and team interview.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Final Decision</h4>
              <p className="text fz15">
                We aim to keep the process transparent, fast, and respectful of
                your time.
              </p>
            </div>
          </>
        );

      case "Work Culture":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Ownership & Trust</h4>
              <p className="text fz15">
                We trust our team members to take ownership, make decisions, and
                deliver outcomes without micromanagement.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Diversity & Inclusion</h4>
              <p className="text fz15">
                Freeio values diverse perspectives and fosters an
                inclusive environment for everyone.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Continuous Learning</h4>
              <p className="text fz15">
                We encourage experimentation, feedback, and continuous skill
                development.
              </p>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Competitive Compensation</h4>
              <p className="text fz15">
                We offer competitive pay based on role, experience, and
                location.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Flexible Work</h4>
              <p className="text fz15">
                Work remotely with flexible hours designed to support your
                lifestyle.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">3. Career Growth</h4>
              <p className="text fz15">
                Access mentorship, learning resources, and growth opportunities
                as the company scales.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">4. Wellness & Balance</h4>
              <p className="text fz15">
                We promote healthy work-life balance with time off and wellness
                support.
              </p>
            </div>
          </>
        );
    }
  };

  return (
    <section className="our-terms">
      <div className="container">
        <div className="row">
          <div className="col-lg-6">
            <div className="main-title">
              <h2>Careers at freelancepivot</h2>
              <p className="text">
                Join a team that’s redefining the future of freelancing and
                remote work.
              </p>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-md-3 col-lg-3 col-xl-2">
            <div className="terms_condition_widget">
              <nav className="nav nav-tabs flex-column">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    className={`nav-link text-start ${
                      currentTab === tab ? "active" : ""
                    }`}
                    onClick={() => setCurrentTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="col-md-9 col-lg-9 col-xl-9 offset-xl-1">
            <div className="terms_condition_grid text-start">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
