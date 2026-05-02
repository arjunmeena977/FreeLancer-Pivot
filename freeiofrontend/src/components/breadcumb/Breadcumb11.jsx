export default function Breadcumb11({ title, location, postedDate, views }) {
  return (
    <>
      <section className="breadcumb-section pt-0">
        <div className="cta-service-v1 freelancer-single-style mx-auto maxw1700 pt120 pt60-sm pb120 pb60-sm bdrs16 position-relative overflow-hidden d-flex align-items-center mx20-lg px30-lg">
          <img
            className="right-bottom-img wow zoomIn"
            src="/images/vector-img/right-bottom.png"
            alt="right-bottom"
          />
          <img
            className="service-v1-vector bounce-y d-none d-xl-block"
            src="/images/vector-img/vector-service-v1.png"
            alt="vector-service"
          />
          <div className="container">
            <div className="row wow fadeInUp">
              <div className="col-xl-7">
                <div className="position-relative">
                  <h2>{title || "Project Details"}</h2>

                  <div className="list-meta mt15">
                    <p className="mb-0 dark-color fz15 fw500 list-inline-item mb5-sm">
                      <i className="flaticon-place vam fz20 text-thm2 me-2" />{" "}
                      {location || 'Remote'}
                    </p>
                    <p className="mb-0 dark-color fz15 fw500 list-inline-item ml15 mb5-sm ml0-xs">
                      <i className="flaticon-calendar text-thm2 vam fz20 me-2" />{" "}
                      {postedDate || 'Recently Posted'}
                    </p>
                    <p className="mb-0 dark-color fz15 fw500 list-inline-item ml15 mb5-sm ml0-xs">
                      <i className="flaticon-website text-thm2 vam fz20 me-2" />{" "}
                      {views || 0} Views
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
