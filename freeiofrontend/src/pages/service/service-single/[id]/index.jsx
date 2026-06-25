import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import Breadcumb8 from "@/components/breadcumb/Breadcumb8";
import ServiceDetail1 from "@/components/section/ServiceDetail1";
import TabSection1 from "@/components/section/TabSection1";
import { getServiceById } from "@/services/servicesApi";
import MetaComponent from "@/components/common/MetaComponent";

export default function ServicePageSingle11() {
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
    title: service ? `Freeio - ${service.title}` : "Freeio - Service Single",
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <TabSection1 />
      <Breadcumb3 path={["Home", "Services", service?.category || "Detail"]} />
      <Breadcumb8 />
      {loading ? (
        <div className="container py-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : (
        <ServiceDetail1 service={service} />
      )}
    </>
  );
}
