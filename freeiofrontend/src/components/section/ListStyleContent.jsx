import React, { useState, useEffect } from "react";
import { browseServices } from "@/services/servicesApi";
import Pagination1 from "./Pagination1";
import PopularServiceSlideCard1 from "../card/PopularServiceSlideCard1";
import PopularServiceCard1 from "../card/PopularServiceCard1";
import PopularServiceCard2 from "../card/PopularServiceCard2";
import BestServiceCard1 from "../card/BestServiceCard1";
import { Laptop } from "lucide-react";

export default function ListStyleContent() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const res = await browseServices({ status: "active" });
        if (res.success && Array.isArray(res.data)) {
          // Map DB keys to expected card format
          const formatted = res.data.map(item => ({
            id: item.service_id,
            img: item.image_url || "https://ui-avatars.com/api/?name=Gig&size=300&background=1d78d3&color=fff",
            category: item.category,
            title: item.title,
            rating: item.rating || "5.0",
            review: item.total_reviews || 0,
            price: item.price,
            author: {
              img: "https://ui-avatars.com/api/?name=" + (item.seller_first_name || "F") + "&size=40",
              name: (item.seller_first_name || "") + " " + (item.seller_last_name || "")
            }
          }));
          setServices(formatted);
        }
      } catch (err) {
        console.error("Failed to fetch Gigs/Services:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading services...</span>
        </div>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="container py-5 text-center bg-white rounded-4 shadow-sm border border-light mb-5">
        <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
          <Laptop size={40} />
        </div>
        <h4 className="fw-bold text-dark mb-2">No Gigs Listed</h4>
        <p className="text-muted mx-auto mb-0" style={{ maxWidth: "360px" }}>
          There are no services listed in the database yet. Create a freelancer account and publish a gig to display it here.
        </p>
      </div>
    );
  }

  return (
    <>
      <section className="pt0 pb90">
        <div className="container">
          <div className="row mt35">
            <div className="col-lg-12 mb15">
              <h2>Dynamic Services Directory</h2>
              <p className="text">
                Browse real fixed-price freelance services directly listed on the platform.
              </p>
            </div>
            {services.map((item, i) => (
              <div key={item.id} className="col-sm-6 col-xl-3 mb-4">
                <PopularServiceCard1 data={item} style="style1" />
              </div>
            ))}
          </div>
          <Pagination1 />
        </div>
      </section>
    </>
  );
}
