import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import PopulerService from "@/components/section/PopulerService";
import ServiceDetail2 from "@/components/section/ServiceDetails2";
import TabSection1 from "@/components/section/TabSection1";
import { getServiceById } from "@/services/servicesApi";
import MetaComponent from "@/components/common/MetaComponent";

export default function ServicePageSingle22() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        const res = await getServiceById(id);
        if (res.success) {
          setService(res.data);
        }
      } catch (err) {
        console.error("Failed to load service detail:", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchService();
    }
  }, [id]);

  const metadata = {
    title: service ? `Freeio - ${service.title}` : "Freeio - Service Detail",
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <TabSection1 />
      <Breadcumb3 path={["Home", "Services", service?.category || "Detail"]} />
      {loading ? (
        <div className="container py-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : (
        <ServiceDetail2 service={service} />
      )}
      <PopulerService />
    </>
  );
}
