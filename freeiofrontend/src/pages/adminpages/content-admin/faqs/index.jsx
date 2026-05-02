import { useEffect, useState } from "react";
import { API } from "@/Common/ServerAPI";
import AdminDashboardLayout from "../../../../components/dashboard/AdminDashboardLayout";

export default function ContentFAQs() {
  const [faqs, setFaqs] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadFaqs = async () => {
      try {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          setApiError("Please login to load FAQs.");
          return;
        }

        const response = await fetch(`${API.BaseUrl}/admin/content/faqs`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Failed to load FAQs");
        }

        if (isMounted) {
          setFaqs(Array.isArray(data.faqs) ? data.faqs : []);
        }
      } catch (error) {
        if (isMounted) {
          setApiError(error.message || "Failed to load FAQs.");
        }
      }
    };

    loadFaqs();

    return () => {
      isMounted = false;
    };
  }, []);

  const addFaq = async () => {
    try {
      setApiError("");
      const trimmedQuestion = question.trim();
      const trimmedAnswer = answer.trim();

      if (!trimmedQuestion || !trimmedAnswer) {
        setApiError("Question and answer are required.");
        return;
      }

      setIsSaving(true);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/content/faqs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          answer: trimmedAnswer,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create FAQ.");
      }

      const createdFaq = data.faq;
      setFaqs((prev) => [createdFaq, ...prev]);
      setQuestion("");
      setAnswer("");
    } catch (error) {
      setApiError(error.message || "Failed to create FAQ.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteFaq = async (id) => {
    try {
      setDeletingId(id);
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        throw new Error("Please login to continue.");
      }

      const response = await fetch(`${API.BaseUrl}/admin/content/faqs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to delete FAQ.");
      }

      setFaqs((prev) => prev.filter((faq) => faq.id !== id));
    } catch (error) {
      setApiError(error.message || "Failed to delete FAQ.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminDashboardLayout adminRole="content_admin">
      <div className="dashboard__content">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>FAQs</h2>
              <p className="text">Manage frequently asked questions</p>
            </div>
          </div>
        </div>

        <div className="row mb40">
          <div className="col-lg-12">
            <div className="dashboard_card">
              <h4 className="mb20">Add FAQ</h4>

              {apiError && <div className="text-danger mb10">{apiError}</div>}

              <input
                type="text"
                className="form-control mb15"
                placeholder="Question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />

              <textarea
                className="form-control mb15"
                placeholder="Answer"
                rows={4}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />

              <button className="btn btn-primary text-white" onClick={addFaq} disabled={isSaving}>
                {isSaving ? "Adding..." : "Add FAQ"}
              </button>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="dashboard_card">
              <h4 className="mb20">FAQ List</h4>

              {faqs.length === 0 ? (
                <p className="text-muted">No FAQs available.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Question</th>
                      <th>Answer</th>
                      <th style={{ width: 120 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faqs.map((faq) => (
                      <tr key={faq.id}>
                        <td>{faq.question}</td>
                        <td>{faq.answer}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => deleteFaq(faq.id)}
                            disabled={deletingId === faq.id}
                          >
                            {deletingId === faq.id ? "Deleting..." : "Delete"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
