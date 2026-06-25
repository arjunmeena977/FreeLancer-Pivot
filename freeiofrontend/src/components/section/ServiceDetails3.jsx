import ServiceDetailComment1 from "../element/ServiceDetailComment1";
import ServiceDetailExtra1 from "../element/ServiceDetailExtra1";
import ServiceDetailFaq1 from "../element/ServiceDetailFaq1";
import ServiceDetailPrice1 from "../element/ServiceDetailPrice1";
import ServiceDetailReviewInfo1 from "../element/ServiceDetailReviewInfo1";
import { Sticky, StickyContainer } from "react-sticky";
import useScreen from "@/hook/useScreen";
import ServiceContactWidget1 from "../element/ServiceContactWidget1";

export default function ServiceDetail3({ service }) {
  const isMatchedScreen = useScreen(1216);

  if (!service) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">Loading gig details...</p>
      </div>
    );
  }

  return (
    <>
      <StickyContainer>
        <section className="pt10 pb90 pb30-md">
          <div className="container">
            <div className="row wrap">
              <div className="col-lg-8">
                <div className="column">
                  <div className="row px30 bdr1 pt30 pb-0 mb30 bg-white bdrs12 wow fadeInUp default-box-shadow1">
                    <div className="col-xl-12 mb30 pb30 bdrb1">
                      <div className="position-relative">
                        <h2>{service.title}</h2>
                        <div className="list-meta mt30">
                          <a className="list-inline-item mb5-sm" href="#">
                            <span className="position-relative mr10">
                              <img
                                className="rounded-circle"
                                src="https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true"
                                alt="Freelancer Photo"
                              />
                              <span className="online-badge"></span>
                            </span>
                            <span className="fz14">{service.seller_name || "Eleanor Pena"}</span>
                          </a>
                          <p className="mb-0 dark-color fz14 list-inline-item ml25 ml15-sm mb5-sm ml0-xs">
                            <i className="fas fa-star vam fz10 review-color me-2"></i>{" "}
                            {service.rating || "5.0"} ({service.total_reviews || 0} reviews)
                          </p>
                          <p className="mb-0 dark-color fz14 list-inline-item ml25 ml15-sm mb5-sm ml0-xs">
                            <i className="flaticon-file-1 vam fz20 me-2"></i> 0 Order in Queue
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-sm-6 col-md-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-calendar" />
                          </div>
                          <div className="details">
                            <h5 className="title">Delivery Time</h5>
                            <p className="mb-0 text">{service.delivery_time} Days</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-goal" />
                          </div>
                          <div className="details">
                            <h5 className="title">English Level</h5>
                            <p className="mb-0 text">Professional</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-md-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-tracking" />
                          </div>
                          <div className="details">
                            <h5 className="title">Location</h5>
                            <p className="mb-0 text">Remote</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 rounded-4 overflow-hidden shadow-sm" style={{ maxHeight: "400px" }}>
                    <img 
                      src={service.image_url || "https://ui-avatars.com/api/?name=Gig&size=600&background=1d78d3&color=fff"} 
                      alt={service.title} 
                      className="w-100 h-100 object-fit-cover"
                      style={{ objectFit: "cover" }}
                    />
                  </div>

                  <div className="service-about">
                    <div className="px30 bdr1 pt30 pb-0 mb30 bg-white bdrs12 wow fadeInUp default-box-shadow1">
                      <h4>About</h4>
                      <p className="text mb30" style={{ whiteSpace: "pre-line", lineHeight: "1.7", color: "#4f5e71" }}>
                        {service.description}
                      </p>
                      <div className="d-flex align-items-start mb50 gap-4 flex-wrap pb-3">
                        <div className="list1">
                          <h6 className="fw-bold text-muted small mb-1">CATEGORY</h6>
                          <p className="text-dark mb-0 fw-semibold">{service.category}</p>
                        </div>
                        <div className="list1">
                          <h6 className="fw-bold text-muted small mb-1">DELIVERY</h6>
                          <p className="text-dark mb-0 fw-semibold">{service.delivery_time} Days</p>
                        </div>
                      </div>
                    </div>
                    <div className="px30 bdr1 pt30 pb-0 mb30 bg-white bdrs12 wow fadeInUp default-box-shadow1">
                      <h4>Compare Packages</h4>
                      <div className="table-style2 table-responsive bdr1 mt30 mb60">
                        <table className="table table-borderless mb-0">
                          <thead className="t-head">
                            <tr>
                              <th className="col" scope="col" />
                              <th className="col" scope="col">
                                <span className="h2">
                                  ${service.price} <small>/ Package</small>
                                </span>
                                <br />
                                <span className="h4">Standard Gig Plan</span>
                                <br />
                                <span className="text">
                                  Full delivery of the advertised service package.
                                </span>
                              </th>
                            </tr>
                          </thead>
                          <tbody className="t-body">
                            <tr className="bgc-thm3">
                              <th scope="row">Source file</th>
                              <td>
                                <a className="check_circle bgc-thm">
                                  <span className="fas fa-check" />
                                </a>
                              </td>
                            </tr>
                            <tr>
                              <th scope="row">Delivery Time </th>
                              <td>{service.delivery_time} Days</td>
                            </tr>
                            <tr className="bgc-thm3">
                              <th scope="row">Total</th>
                              <td>${service.price}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="px30 bdr1 pt30 pb-0 mb30 bg-white bdrs12 wow fadeInUp default-box-shadow1">
                      <h4>Frequently Asked Questions</h4>
                      <ServiceDetailFaq1 />
                    </div>
                    <div className="px30 bdr1 pt30 pb-0 mb30 bg-white bdrs12 wow fadeInUp default-box-shadow1">
                      <h4>Add Extra Services</h4>
                      <ServiceDetailExtra1 />
                    </div>
                    <div className="px30 bdr1 pt30 pb-0 mb30 bg-white bdrs12 wow fadeInUp default-box-shadow1">
                      <ServiceDetailReviewInfo1 />
                      <ServiceDetailComment1 />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="column">
                  {isMatchedScreen ? (
                    <Sticky>
                      {({ style }) => (
                        <div className="scrollbalance-inner" style={style}>
                          <div className="blog-sidebar ms-lg-auto">
                            <ServiceDetailPrice1 service={service} />
                            <ServiceContactWidget1 />
                          </div>
                        </div>
                      )}
                    </Sticky>
                  ) : (
                    <div className="scrollbalance-inner">
                      <div className="blog-sidebar ms-lg-auto">
                        <ServiceDetailPrice1 service={service} />
                        <ServiceContactWidget1 />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </StickyContainer>
    </>
  );
}
