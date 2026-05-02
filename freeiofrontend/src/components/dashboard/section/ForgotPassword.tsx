// ForgotPassword.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email");
      return;
    }

    setError(null);

    // TODO: call your API to send reset link and get token
    const token = "dummy-token"; // remove when API ready
    navigate(
      `/change-password?token=${token}&email=${encodeURIComponent(email)}`
    );
  };

  return (
    <>
      {/* Global header (uncomment if you have it) */}
      {/* <Header /> */}

      <section className="our-register">
        <div className="container">
          {/* Page heading */}
          <div className="row">
            <div
              className="col-lg-6 m-auto wow fadeInUp"
              data-wow-delay="300ms"
            >
              <div className="main-title text-center">
                <h2 className="title">Forgot Password</h2>
                <p className="paragraph">
                  Enter your email address to receive a password reset link.
                </p>
              </div>
            </div>
          </div>

          {/* Your existing card */}
          <div className="row wow fadeInRight" data-wow-delay="300ms">
            <div className="col-xl-6 mx-auto">
              <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
                <div className="bdrb1 pb15 mb25">
                  <h5 className="list-title">Lost your password?</h5>
                  <p className="text-muted">
                    Enter your email to reset your password.
                  </p>
                </div>
                <div className="col-lg-12">
                  <form className="form-style1" onSubmit={handleSubmit}>
                    <div className="mb20">
                      <label className="heading-color ff-heading fw500 mb10">
                        Email address
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {error && (
                        <small className="text-danger d-block mt5">
                          {error}
                        </small>
                      )}
                    </div>
                    <div className="text-start">
                      <button className="ud-btn btn-thm" type="submit">
                        Send reset link
                        <i className="fal fa-arrow-right-long" />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
