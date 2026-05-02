import { useState } from "react";
import { Link } from "react-router-dom";
import { API } from "@/Common/ServerAPI";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSocial = (provider) => {
    setError(null);
    const redirect = `${window.location.origin}/social-callback`;

    // user_type is optional; defaulting to client for new accounts.
    const url = `${API.BaseUrl}/auth/${provider}?redirect=${encodeURIComponent(
      redirect
    )}&remember=${rememberMe ? "1" : "0"}&user_type=client`;

    window.location.href = url;
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${API.BaseUrl}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_email: email,
          user_password: password,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Invalid credentials");
      }

      const data = await res.json();
      console.log("âœ… Login successful:", data);

      // Use AuthContext login (handles storage and navigation)
      login(data.user, {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      }, rememberMe);

    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="our-login">
        <div className="container">
          <div className="row">
            <div
              className="col-lg-6 m-auto wow fadeInUp"
              data-wow-delay="300ms"
            >
              <div className="main-title text-center">
                <h2 className="title">Log In</h2>
                <p className="paragraph">
                  Give your visitor a smooth online experience with a solid UX
                  design
                </p>
              </div>
            </div>
          </div>
          <div className="row wow fadeInRight" data-wow-delay="300ms">
            <div className="col-xl-6 mx-auto">
              <div className="log-reg-form search-modal form-style1 bgc-white p30 p30-sm default-box-shadow1 bdrs12">
                <div className="mb30">
                  <h4>We're glad to see you again!</h4>
                  <p className="text">
                    Don't have an account?{" "}
                    <Link to="/register" className="text-thm">
                      Sign Up!
                    </Link>
                  </p>
                </div>

                <div className="mb20">
                  <label className="form-label fw600 dark-color">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="admin@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb15">
                  <label className="form-label fw600 dark-color">
                    Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="*******"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="checkbox-style1 d-block d-sm-flex align-items-center justify-content-between mb20">
                  <label className="custom_checkbox fz14 ff-heading">
                    Remember me
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="checkmark" />
                  </label>
                  <Link to="/forgot-password" className="fz14 ff-heading">
                    Lost your password?
                  </Link>
                </div>

                {error && (
                  <div className="mb15">
                    <small className="text-danger">{error}</small>
                  </div>
                )}

                <div className="d-grid mb20">
                  <button
                    className="ud-btn btn-thm"
                    type="button"
                    onClick={handleLogin}
                    disabled={loading}
                  >
                    {loading ? "Logging in..." : "Log In"}{" "}
                    <i className="fal fa-arrow-right-long" />
                  </button>
                </div>

                <div className="hr_content mb20">
                  <hr />
                  <span className="hr_top_text">OR</span>
                </div>

                <div className="d-flex flex-column flex-md-row gap-2 justify-content-between social-login-buttons">
                  <button
                    className="ud-btn btn-fb"
                    type="button"
                    onClick={() => handleSocial("facebook")}
                  >
                    <i className="fab fa-facebook-f" /> Continue with Facebook
                  </button>
                  <button
                    className="ud-btn btn-google"
                    type="button"
                    onClick={() => handleSocial("google")}
                  >
                    <i className="fab fa-google" /> Continue with Google
                  </button>
                  <button
                    className="ud-btn btn-apple"
                    type="button"
                    onClick={() => handleSocial("apple")}
                  >
                    <i className="fab fa-apple" /> Continue with Apple
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
