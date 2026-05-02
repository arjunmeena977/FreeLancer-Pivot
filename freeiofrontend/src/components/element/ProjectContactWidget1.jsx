import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { createConversation } from "@/services/messageApi";
import { getCurrentSubscription } from "@/services/freelancerApi";

export default function ProjectContactWidget1({ project }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [notice, setNotice] = useState(null);

  if (!project) {
    return null;
  }

  const getClientName = () => {
    if (project.client_name) {
      return project.client_name;
    }
    if (project.client_first_name || project.client_last_name) {
      return `${project.client_first_name || ''} ${project.client_last_name || ''}`.trim();
    }
    return 'Anonymous';
  };

  const getInitials = () => {
    const name = getClientName();
    return name.split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  const openConversationWithClient = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.user_type !== 'freelancer') {
      navigate('/messages-chat');
      return;
    }

    if (!project.project_id || !project.client_id) {
      setNotice({
        type: 'error',
        text: 'Unable to start chat for this project. Missing project/client info.',
      });
      return;
    }

    try {
      setCheckingAccess(true);
      setNotice(null);

      const currentSubscription = await getCurrentSubscription();
      const planType = String(currentSubscription?.plan_type || '').toLowerCase();
      const hasPaidMembership = !!currentSubscription && planType !== 'free';

      if (!hasPaidMembership) {
        setNotice({
          type: 'warning',
          text: 'Direct client chat is available only on paid membership plans.',
        });
        return;
      }

      const response = await createConversation(project.project_id, project.client_id);
      const conversationId = response?.data?.conversation_id;

      if (!conversationId) {
        throw new Error('Conversation could not be created.');
      }

      navigate(`/messages-chat?conversationId=${conversationId}`);
    } catch (error) {
      setNotice({
        type: 'error',
        text: error?.response?.data?.message || 'Failed to start conversation. Please try again.',
      });
    } finally {
      setCheckingAccess(false);
    }
  };

  return (
    <>
      <div className="freelancer-style1 service-single mb-0 bdrs8">
        <h4>About Client</h4>
        <div className="wrapper d-flex align-items-center mt20">
          <div className="thumb position-relative mb25">
            <img
              className="rounded-circle mx-auto"
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(getInitials())}&size=60&background=1d78d3&color=fff&bold=true`}
              alt="client"
            />
          </div>
          <div className="ml20">
            <h5 className="title mb-1">{getClientName()}</h5>
            <p className="mb-0">{project.category || 'General'}</p>
            {project.client_email && (
              <p className="mb-0 fz14 text-muted">{project.client_email}</p>
            )}
          </div>
        </div>
        <hr className="opacity-100" />
        <div className="details">
          <div className="fl-meta d-flex align-items-center justify-content-between">
            <a className="meta fw500 text-start">
              Category
              <br />
              <span className="fz14 fw400">{project.category || 'N/A'}</span>
            </a>
            <a className="meta fw500 text-start">
              Status
              <br />
              <span className="fz14 fw400 text-capitalize">{project.status || 'Open'}</span>
            </a>
            <a className="meta fw500 text-start">
              Posted
              <br />
              <span className="fz14 fw400">
                {project.created_at 
                  ? new Date(project.created_at).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })
                  : 'Recently'}
              </span>
            </a>
          </div>
        </div>
        <div className="d-grid mt30">
          <button
            type="button"
            className="ud-btn btn-thm-border"
            onClick={openConversationWithClient}
            disabled={checkingAccess}
          >
            {checkingAccess ? 'Opening chat...' : 'Contact Client'}
            <i className="fal fa-arrow-right-long" />
          </button>
          {notice && (
            <div
              className={`mt-2 small ${notice.type === 'warning' ? 'text-warning' : 'text-danger'}`}
            >
              {notice.text}
              {notice.type === 'warning' && (
                <>
                  {' '}
                  <Link to="/freelancer/subscriptions" className="text-decoration-underline">
                    Upgrade membership
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
