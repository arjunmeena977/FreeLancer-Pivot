import { useState } from "react";

const tabs = [
  "Information We Collect",
  "How We Use Information",
  "Data Sharing & Disclosure",
  "Cookies & Tracking",
  "Your Rights",
];

export default function PrivacyPolicy() {
  const [currentTab, setCurrentTab] = useState("Information We Collect");

  const renderContent = () => {
    switch (currentTab) {
      case "Information We Collect":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Personal Information</h4>
              <p className="text fz15">
                We collect personal information you provide directly to us,
                including your name, email address, payment details, account
                credentials, and profile information when you register or use
                Freeio.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Usage Data</h4>
              <p className="text fz15">
                We automatically collect information about how you interact
                with our platform, including IP address, browser type, device
                information, pages viewed, and activity timestamps.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Transaction Information</h4>
              <p className="text fz15">
                When payments are processed, we collect transaction details
                such as payment method, amount, and transaction history. Payment
                data is securely handled by third-party payment providers.
              </p>
            </div>
          </>
        );

      case "How We Use Information":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Platform Operations</h4>
              <p className="text fz15">
                We use your information to operate, maintain, and improve
                Freeio, including account management, service delivery,
                customer support, and payment processing.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Communication</h4>
              <p className="text fz15">
                Your contact information may be used to send service updates,
                security alerts, policy changes, and important administrative
                messages related to your account.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Analytics & Improvements</h4>
              <p className="text fz15">
                We analyze usage data to understand user behavior, improve
                platform functionality, and develop new features.
              </p>
            </div>
          </>
        );

      case "Data Sharing & Disclosure":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Service Providers</h4>
              <p className="text fz15">
                We may share your information with trusted third-party service
                providers who assist with hosting, payments, analytics, and
                customer support, under strict confidentiality agreements.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Legal Requirements</h4>
              <p className="text fz15">
                We may disclose information if required by law, regulation,
                legal process, or to protect the rights, safety, and security of
                Freeio and its users.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">3. Business Transfers</h4>
              <p className="text fz15">
                In the event of a merger, acquisition, or sale of assets, your
                information may be transferred as part of the business
                transaction.
              </p>
            </div>
          </>
        );

      case "Cookies & Tracking":
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Cookies</h4>
              <p className="text fz15">
                Freeio uses cookies and similar technologies to enhance
                user experience, remember preferences, and improve site
                performance.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">2. Analytics Tools</h4>
              <p className="text fz15">
                We may use third-party analytics tools to collect and analyze
                usage data. You can manage cookie preferences through your
                browser settings.
              </p>
            </div>
          </>
        );

      default:
        return (
          <>
            <div className="grids mb40">
              <h4 className="title">1. Access & Correction</h4>
              <p className="text fz15">
                You have the right to access, update, or correct your personal
                information through your account settings or by contacting us.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">2. Data Deletion</h4>
              <p className="text fz15">
                You may request deletion of your personal data, subject to legal
                and contractual obligations.
              </p>
            </div>

            <div className="grids mb40">
              <h4 className="title">3. Data Security</h4>
              <p className="text fz15">
                We implement reasonable security measures to protect your
                information, but no system is completely secure.
              </p>
            </div>

            <div className="grids">
              <h4 className="title">4. Policy Updates</h4>
              <p className="text fz15">
                We may update this Privacy Policy from time to time. Continued
                use of Freeio constitutes acceptance of the updated
                policy.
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
              <h2>Privacy Policy</h2>
              <p className="text">
                This Privacy Policy explains how Freeio collects, uses,
                and protects your personal information.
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
