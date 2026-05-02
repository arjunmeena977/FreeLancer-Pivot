import { useLocation } from "react-router-dom";

const faqs = [
  {
    id: 1,
    question: "What is Freelancepivot?",
    answer:
      "Freelancepivot is a marketplace that connects businesses with skilled freelancers for projects across design, development, marketing, writing, and more.",
  },
  {
    id: 2,
    question: "How do I hire a freelancer?",
    answer:
      "Create an account, post your project with requirements and budget, review proposals, and hire the freelancer that best fits your needs.",
  },
  {
    id: 3,
    question: "How do freelancers get paid?",
    answer:
      "Payments are held securely in escrow and released to freelancers once the client approves the completed work.",
  },
  {
    id: 4,
    question: "What payment methods are supported?",
    answer:
      "Freelancepivot supports major credit/debit cards, UPI, and online wallets depending on your region.",
  },
  {
    id: 5,
    question: "Can I cancel a project?",
    answer:
      "Yes. Projects can be canceled according to our dispute and refund policy if work has not been completed or delivered.",
  },
  {
    id: 6,
    question: "Is Freelancepivot safe to use?",
    answer:
      "Yes. We provide secure payments, verified profiles, and dispute resolution to ensure a safe experience for both clients and freelancers.",
  },
];

export default function OurFaq1() {
  const { pathname } = useLocation();

  return (
    <section
      className={`our-faqs pb50 ${
        pathname === "/become-seller"
          ? "pt-0"
          : pathname === "/contact"
          ? "pb70"
          : ""
      }`}
    >
      <div className="container">
        <div className="row wow fadeInUp">
          <div className="col-lg-6 m-auto">
            <div className="main-title text-center">
              <h2 className="title">Frequently Asked Questions</h2>
              <p className="paragraph mt10">
                Everything you need to know about using Freeio.
              </p>
            </div>
          </div>
        </div>

        <div className="row wow fadeInUp" data-wow-delay="300ms">
          <div className="col-lg-8 mx-auto">
            <div className="accordion-style1 faq-page mb-4 mb-lg-5">
              <div className="accordion" id="accordionExample">
                {faqs.map((faq, index) => (
                  <div
                    key={faq.id}
                    className={`accordion-item ${
                      index === 0 ? "active" : ""
                    }`}
                  >
                    <h2
                      className="accordion-header"
                      id={`heading${faq.id}`}
                    >
                      <button
                        className={`accordion-button ${
                          index !== 0 ? "collapsed" : ""
                        }`}
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#collapse${faq.id}`}
                        aria-expanded={index === 0 ? "true" : "false"}
                        aria-controls={`collapse${faq.id}`}
                      >
                        {faq.question}
                      </button>
                    </h2>

                    <div
                      id={`collapse${faq.id}`}
                      className={`accordion-collapse collapse ${
                        index === 0 ? "show" : ""
                      }`}
                      aria-labelledby={`heading${faq.id}`}
                      data-bs-parent="#accordionExample"
                    >
                      <div className="accordion-body">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
