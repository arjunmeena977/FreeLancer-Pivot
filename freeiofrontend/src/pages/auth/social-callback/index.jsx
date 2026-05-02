import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { API } from "@/Common/ServerAPI";
import { useAuth } from "@/context/AuthContext";

export default function SocialCallbackPage() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const effectRan = useRef(false);

  useEffect(() => {
    if (effectRan.current) return;
    
    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const access_token = params.get("access_token") || "";
      const refresh_token = params.get("refresh_token") || "";
      const remember = params.get("remember") === "1";
      const err = params.get("error");

      if (err) {
        setError(err);
        return;
      }

      if (!access_token || !refresh_token) {
        // Since React 18 strict mode mounts twice, if we cleared the URL on first mount,
        // the second mount will have empty tokens. effectRan prevents this branch from running twice.
        // But if it's the actual first run and they are empty, we show the error.
        setError("Missing tokens from social login callback.");
        return;
      }

      effectRan.current = true;

      // Clean tokens from URL ASAP
      try {
        window.history.replaceState({}, document.title, "/social-callback");
      } catch {
        // ignore
      }

      try {
        const res = await fetch(`${API.BaseUrl}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch user profile");
        }

        if (!data.user) {
          throw new Error("Invalid response from server");
        }

        login(
          data.user,
          { access_token, refresh_token },
          remember
        );
      } catch (e) {
        setError(e.message || "Social login failed");
      }
    };

    run();
  }, [login]);

  return (
    <section className="our-login pt60 pb60">
      <div className="container">
        <div className="row">
          <div className="col-xl-6 mx-auto">
            <div className="log-reg-form bgc-white p30 bdrs12">
              <h3 className="mb20">Signing you inâ€¦</h3>

              {error ? (
                <div>
                  <p className="text-danger mb15">{error}</p>
                  <Link className="ud-btn btn-thm" to="/login">
                    Back to login
                  </Link>
                </div>
              ) : (
                <p className="mb0">Please wait. Weâ€™re finishing your login.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
