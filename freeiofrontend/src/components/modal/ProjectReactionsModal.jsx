import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api';

const getAuthToken = () => localStorage.getItem('access_token');

const createAuthHeaders = () => ({
  headers: {
    ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}),
    'Content-Type': 'application/json'
  }
});

export default function ProjectReactionsModal({ projectId, isOpen, onClose }) {
  const [reactions, setReactions] = useState([]);
  const [counts, setCounts] = useState({ likes: 0, dislikes: 0 });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'likes', 'dislikes'

  useEffect(() => {
    if (isOpen && projectId) {
      fetchReactions();
      fetchCounts();
    }
  }, [isOpen, projectId]);

  const fetchReactions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/client/projects/${projectId}/reactions`,
        createAuthHeaders()
      );
      setReactions(response.data);
    } catch (error) {
      console.error("Error fetching reactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCounts = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/client/projects/${projectId}/reactions/counts`,
        createAuthHeaders()
      );
      setCounts(response.data);
    } catch (error) {
      console.error("Error fetching reaction counts:", error);
    }
  };

  const filteredReactions = reactions.filter(r => {
    if (activeTab === 'likes') return r.reaction_type === 'like';
    if (activeTab === 'dislikes') return r.reaction_type === 'dislike';
    return true;
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="modal fade show d-block" tabIndex={-1} role="dialog" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Project Reactions</h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label="Close"
              />
            </div>
            
            <div className="modal-body">
              {/* Tabs */}
              <ul className="nav nav-tabs mb-3" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveTab('all')}
                  >
                    All ({reactions.length})
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'likes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('likes')}
                  >
                    <i className="fas fa-thumbs-up text-primary me-1" />
                    Likes ({counts.likes})
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'dislikes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('dislikes')}
                  >
                    <i className="fas fa-thumbs-down text-danger me-1" />
                    Dislikes ({counts.dislikes})
                  </button>
                </li>
              </ul>

              {/* Reactions List */}
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : filteredReactions.length === 0 ? (
                <div className="alert alert-info">
                  No {activeTab === 'all' ? '' : activeTab} reactions yet.
                </div>
              ) : (
                <div className="list-group">
                  {filteredReactions.map((reaction, index) => (
                    <div key={index} className="list-group-item d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center">
                        <div className="flex-shrink-0">
                          <img
                            className="rounded-circle"
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                              reaction.user_name || reaction.first_name || 'User'
                            )}&size=40&background=1d78d3&color=fff&bold=true`}
                            alt="user"
                            width="40"
                            height="40"
                          />
                        </div>
                        <div className="flex-grow-1 ms-3">
                          <h6 className="mb-0">
                            {reaction.user_name || 
                             `${reaction.first_name || ''} ${reaction.last_name || ''}`.trim() || 
                             'Anonymous User'}
                          </h6>
                          <small className="text-muted">{reaction.user_email}</small>
                        </div>
                      </div>
                      <div className="text-end">
                        {reaction.reaction_type === 'like' ? (
                          <i className="fas fa-thumbs-up text-primary fz20" />
                        ) : (
                          <i className="fas fa-thumbs-down text-danger fz20" />
                        )}
                        <div className="text-muted fz12 mt-1">
                          {new Date(reaction.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
