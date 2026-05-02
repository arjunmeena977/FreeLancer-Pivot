import { useState } from "react";

const tabs = [
  "Getting Started",
  "Account Management",
  "Payments & Withdrawals",
  "Projects & Contracts",
  "Contact & Support",
];

export default function HelpSupport() {
  const [currentTab, setCurrentTab] = useState("Getting Started");

  const renderContent = () => {
    switch (currentTab) {
      case "Getting Started":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Creating Your Freeio Account</h4>
              <p className="text fz15">
                Sign up using your email address and verify your account to get
                started. Once registered, complete your profile to begin
                applying for projects or hiring freelancers.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Completing Your Profile</h4>
              <p className="text fz15">
                A complete profile increases trust and visibility. Add your
                skills, experience, portfolio, and a professional profile photo
                to stand out.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Using the Dashboard</h4>
              <p className="text fz15">
                Your dashboard allows you to manage projects, proposals,
                messages, and payments all in one place.
              </p>
            </div>
          </>
        );

      case "Account Management":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Updating Account Information</h4>
              <p className="text fz15">
                You can update your name, email, password, and profile details
                anytime from your account settings.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Account Security</h4>
              <p className="text fz15">
                Keep your account secure by using a strong password and logging
                out from shared or public devices.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Deactivating Your Account</h4>
              <p className="text fz15">
                If you no longer wish to use Freeio, you can request
                account deactivation through your settings or by contacting
                support.
              </p>
            </div>
          </>
        );

      case "Payments & Withdrawals":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Getting Paid</h4>
              <p className="text fz15">
                Payments are released after clients approve completed work or
                milestones. Funds are processed securely through supported
                payment methods.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Service Fees</h4>
              <p className="text fz15">
                Freeio applies a service fee to completed projects.
                Applicable fees are always displayed before confirmation.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Payment Issues</h4>
              <p className="text fz15">
                If a payment is delayed or missing, please contact support with
                the project and transaction details for quick assistance.
              </p>
            </div>
          </>
        );

      case "Projects & Contracts":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Posting & Applying for Projects</h4>
              <p className="text fz15">
                Clients can post projects with clear requirements, while
                freelancers can submit proposals outlining their approach,
                pricing, and timeline.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Managing Active Projects</h4>
              <p className="text fz15">
                Use the project workspace to chat, share files, track progress,
                and manage milestones until completion.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Dispute Resolution</h4>
              <p className="text fz15">
                If disagreements arise, Freeio offers a dispute
                resolution process to help reach a fair outcome for both
                parties.
              </p>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Contacting Support</h4>
              <p className="text fz15">
                Reach out to our support team through the help center or email
                for assistance with technical issues or account concerns.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Reporting Problems</h4>
              <p className="text fz15">
                You can report suspicious activity, policy violations, or bugs
                directly from the platform to help keep the community safe.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Response Time</h4>
              <p className="text fz15">
                Our support team aims to respond to all inquiries as quickly as
                possible, typically within 24–48 business hours.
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
              <h2>Help & Support</h2>
              <p className="text">
                Get help, find answers, and learn how to use Freeio
                effectively.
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
