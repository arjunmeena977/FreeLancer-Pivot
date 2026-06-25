import ServiceDetailComment1 from "../element/ServiceDetailComment1";
import ServiceDetailExtra1 from "../element/ServiceDetailExtra1";
import ServiceDetailFaq1 from "../element/ServiceDetailFaq1";
import ServiceDetailPrice1 from "../element/ServiceDetailPrice1";
import ServiceDetailReviewInfo1 from "../element/ServiceDetailReviewInfo1";
import ServiceDetailSlider1 from "../element/ServiceDetailSlider1";
import { Sticky, StickyContainer } from "react-sticky";
import useScreen from "@/hook/useScreen";
import ServiceContactWidget1 from "../element/ServiceContactWidget1";

export default function ServiceDetail1({ service }) {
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
                  {/* Slider or Main Image */}
                  <div className="mb-4 rounded-4 overflow-hidden shadow-sm" style={{ maxHeight: "400px" }}>
                    <img 
                      src={service.image_url || "https://ui-avatars.com/api/?name=Gig&size=600&background=1d78d3&color=fff"} 
                      alt={service.title} 
                      className="w-100 h-100 object-fit-cover"
                      style={{ objectFit: "cover" }}
                    />
                  </div>

                  <div className="service-about p-4 bg-white rounded-4 shadow-sm border border-light mb-4">
                    <h4 className="fw-bold mb-3 text-dark">About This Gig</h4>
                    <p className="text mb30" style={{ whiteSpace: "pre-line", lineHeight: "1.7", color: "#4f5e71" }}>
                      {service.description}
                    </p>

                    <div className="d-flex align-items-start gap-5 pt-3 border-top border-light">
                      <div className="list1">
                        <h6 className="fw-bold text-muted small mb-1">CATEGORY</h6>
                        <p className="text-dark mb-0 fw-semibold">{service.category}</p>
                      </div>
                      <div className="list1">
                        <h6 className="fw-bold text-muted small mb-1">DELIVERY</h6>
                        <p className="text-dark mb-0 fw-semibold">{service.delivery_time} Days</p>
                      </div>
                      <div className="list1">
                        <h6 className="fw-bold text-muted small mb-1">RATING</h6>
                        <p className="text-dark mb-0 fw-semibold">★ {service.rating || "5.0"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                    <h4 className="fw-bold text-dark mb-3">Frequently Asked Questions</h4>
                    <ServiceDetailFaq1 />
                    <hr className="opacity-100 my-4" />
                    <ServiceDetailReviewInfo1 />
                    <ServiceDetailComment1 />
                  </div>
                </div>
              </div>

              {/* Sidebar */}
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
