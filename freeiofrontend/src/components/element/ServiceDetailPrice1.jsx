import { useState } from "react";
import { purchaseService } from "@/services/servicesApi";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, HelpCircle } from "lucide-react";

export default function ServiceDetailPrice1({ service }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  if (!service) {
    return (
      <div className="price-widget p-4 text-center">
        <p className="text-muted mb-0">No pricing details available.</p>
      </div>
    );
  }

  const handlePurchase = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await purchaseService(service.service_id);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate("/clientpages/invoices");
        }, 2000);
      }
    } catch (err) {
      console.error("Failed to purchase service:", err);
      setError("Purchase failed. Please make sure you are logged in as a client.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="price-widget p-4 bg-white rounded-4 shadow-sm border border-light">
        {success ? (
          <div className="text-center py-4">
            <div className="spinner-border text-success mb-3" role="status"></div>
            <h6 className="fw-bold text-success mb-1">Purchase Successful!</h6>
            <p className="text-muted small">Redirecting to invoices...</p>
          </div>
        ) : (
          <div className="price-content">
            <div className="price fs-2 fw-bold text-success mb-2">
              ${Number(service.price).toLocaleString()}
            </div>
            <div className="h5 fw-bold text-dark mb-2">{service.title}</div>
            <p className="text-muted fz14 mb-4 line-clamp-3">
              {service.description}
            </p>
            <hr className="opacity-100 mb30" />
            <ul className="p-0 mb30 d-flex flex-column gap-2">
              <li className="fz14 fw500 text-dark d-flex align-items-center gap-2">
                <i className="flaticon-sandclock fz18 text-primary" />
                <span>{service.delivery_time} Days Delivery</span>
              </li>
              <li className="fz14 fw500 text-dark d-flex align-items-center gap-2">
                <ShieldCheck size={18} className="text-success" />
                <span>Secure Payments Escrow</span>
              </li>
            </ul>

            {error && (
              <div className="alert alert-danger border-0 rounded-3 p-2.5 mb-3 text-center" style={{ fontSize: "12px" }}>
                {error}
              </div>
            )}

            <div className="d-grid">
              <button
                onClick={handlePurchase}
                disabled={loading}
                className="btn btn-primary btn-lg py-3 rounded-3 fw-bold shadow-sm transition-all"
                style={{ fontSize: "15px", backgroundColor: "#ff3c6a", borderColor: "#ff3c6a" }}
              >
                {loading ? "Processing..." : `Purchase Service ($${service.price})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
