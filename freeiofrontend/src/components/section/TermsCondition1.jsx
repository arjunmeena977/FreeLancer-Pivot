import { useState } from "react";

const tabs = [
  "Account & Payments",
  "Manage Orders",
  "Returns & Refunds",
  "COVID-19",
  "Other",
];

export default function TermsCondition1() {
  const [currentTab, setCurrentTab] = useState("Other");

  const renderContent = () => {
    switch (currentTab) {
      case "Account & Payments":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Account Registration</h4>
              <p className="text fz15">
                To access certain features of Freeio, you must create an
                account. You agree to provide accurate, current, and complete
                information and to keep your login credentials secure. You are
                responsible for all activities conducted under your account.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. User Eligibility</h4>
              <p className="text fz15">
                You must be at least 18 years old to use Freeio. By
                registering, you confirm that you are legally able to enter into
                binding agreements.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Payments & Fees</h4>
              <p className="text fz15">
                Freeio facilitates payments between clients and
                freelancers. All service fees, commissions, and applicable taxes
                are disclosed before checkout. By completing a transaction, you
                authorize us to process payments through our payment partners.
              </p>
            </div>
          </>
        );

      case "Manage Orders":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Service Orders</h4>
              <p className="text fz15">
                When a client places an order, a binding agreement is formed
                directly between the client and the freelancer. Freeio
                is not a party to this agreement but provides the platform to
                facilitate it.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Order Fulfillment</h4>
              <p className="text fz15">
                Freelancers are expected to deliver services exactly as
                described and within the agreed timeframe. Failure to do so may
                result in cancellation, refunds, or account penalties.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Communication & Revisions</h4>
              <p className="text fz15">
                All communication must remain professional and occur through
                the Freeio platform. Revisions must align with the
                original service scope.
              </p>
            </div>
          </>
        );

      case "Returns & Refunds":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Refund Eligibility</h4>
              <p className="text fz15">
                Refunds may be requested if services are not delivered, are
                materially different from the description, or violate platform
                policies.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Dispute Resolution</h4>
              <p className="text fz15">
                In the event of a dispute, both parties agree to cooperate with
                Freeio’s resolution process. Decisions made through this
                process are final.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Non-Refundable Services</h4>
              <p className="text fz15">
                Completed services, delivered digital work, or services marked
                as non-refundable are not eligible for refunds unless required
                by applicable law.
              </p>
            </div>
          </>
        );

      case "COVID-19":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Service Disruptions</h4>
              <p className="text fz15">
                Freeio is not responsible for service delays or failures
                caused by COVID-19 related issues, including illness,
                restrictions, or government mandates.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">2. Force Majeure</h4>
              <p className="text fz15">
                Events beyond reasonable control — including pandemics, natural
                disasters, or governmental actions — may temporarily excuse
                performance obligations.
              </p>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Content Ownership</h4>
              <p className="text fz15">
                Users retain ownership of their content. By using
                Freeio, you grant us a non-exclusive, worldwide license
                to display and promote your content for platform operations and
                marketing.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Prohibited Conduct</h4>
              <p className="text fz15">
                Users may not engage in fraud, harassment, intellectual
                property violations, fee circumvention, or any unlawful
                activity on the platform.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">3. Account Termination</h4>
              <p className="text fz15">
                Freeio reserves the right to suspend or terminate
                accounts that violate these Terms or applicable laws.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">4. Limitation of Liability</h4>
              <p className="text fz15">
                Freeio is not liable for indirect or consequential
                damages. Our total liability shall not exceed the amount paid by
                the user in the previous 12 months.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">5. Changes & Governing Law</h4>
              <p className="text fz15">
                We may update these Terms at any time. Continued use of the
                platform constitutes acceptance. These Terms are governed by
                applicable local laws.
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
              <h2>Terms and Conditions</h2>
              <p className="text">
                Please read these terms carefully before using Freeio.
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
