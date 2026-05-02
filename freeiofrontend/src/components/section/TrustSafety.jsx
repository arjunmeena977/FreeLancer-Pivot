import { useState } from "react";

const tabs = [
  "User Protection",
  "Secure Payments",
  "Fraud Prevention",
  "Dispute Resolution",
  "Community Guidelines",
];

export default function TrustSafety() {
  const [currentTab, setCurrentTab] = useState("User Protection");

  const renderContent = () => {
    switch (currentTab) {
      case "User Protection":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Account Verification</h4>
              <p className="text fz15">
                freelancepivot uses verification measures to help ensure users
                are authentic, reducing the risk of fake or fraudulent accounts.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Data Security</h4>
              <p className="text fz15">
                We apply industry-standard security practices to protect user
                data and prevent unauthorized access.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Privacy Protection</h4>
              <p className="text fz15">
                Your personal information is handled responsibly and shared
                only when necessary for platform functionality.
              </p>
            </div>
          </>
        );

      case "Secure Payments":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Escrow Protection</h4>
              <p className="text fz15">
                Client payments are securely held until work is approved,
                ensuring freelancers are paid fairly.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Trusted Payment Providers</h4>
              <p className="text fz15">
                All transactions are processed using secure, third-party
                payment providers that meet compliance standards.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Transparent Fees</h4>
              <p className="text fz15">
                Service fees and charges are clearly displayed before
                confirming any transaction.
              </p>
            </div>
          </>
        );

      case "Fraud Prevention":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Activity Monitoring</h4>
              <p className="text fz15">
                We continuously monitor platform activity to detect suspicious
                behavior and policy violations.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Reporting Tools</h4>
              <p className="text fz15">
                Users can report scams, abuse, or suspicious activity directly
                through the platform.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Enforcement Actions</h4>
              <p className="text fz15">
                Accounts that violate policies may be restricted, suspended,
                or removed to keep the marketplace safe.
              </p>
            </div>
          </>
        );

      case "Dispute Resolution":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Fair Mediation</h4>
              <p className="text fz15">
                freelancepivot offers a structured dispute resolution process
                to help resolve conflicts professionally.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Evidence-Based Review</h4>
              <p className="text fz15">
                Both parties may submit evidence, such as messages and files,
                to support their case.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Final Decisions</h4>
              <p className="text fz15">
                Decisions are made fairly based on platform policies and
                available information.
              </p>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Respectful Behavior</h4>
              <p className="text fz15">
                All users are expected to communicate professionally and
                respectfully at all times.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Prohibited Activities</h4>
              <p className="text fz15">
                Fraud, harassment, spam, and misuse of the platform are
                strictly prohibited.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Policy Enforcement</h4>
              <p className="text fz15">
                Violations of community guidelines may result in warnings,
                account restrictions, or permanent removal.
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
              <h2>Trust & Safety</h2>
              <p className="text">
                Learn how freelancepivot protects users and maintains a safe,
                secure, and trusted marketplace.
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
