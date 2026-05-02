import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { verifySubscriptionPayment } from '../../../services/freelancerApi';
import '../../../styles/subscription-success.css';

const SubscriptionSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('Verifying your payment...');
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = searchParams.get('session_id');
      
      if (!sessionId) {
        setStatus('error');
        setMessage('Invalid payment session. Please try again.');
        setTimeout(() => navigate('/freelancer/subscriptions'), 3000);
        return;
      }

      try {
        const data = await verifySubscriptionPayment(sessionId);
        const verifiedSubscription = data?.subscription || data || null;

        if (verifiedSubscription) {
          setStatus('success');
          setSubscription(verifiedSubscription);
          setMessage('Your subscription has been activated successfully!');
          
          // Redirect to subscriptions page after 3 seconds
          setTimeout(() => navigate('/freelancer/subscriptions'), 3000);
        } else {
          setStatus('error');
          setMessage('Payment verification failed. Please contact support.');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        setStatus('error');
        setMessage(error?.response?.data?.message || 'Payment verification failed. Please try again or contact support.');
        setTimeout(() => navigate('/freelancer/subscriptions'), 5000);
      }
    };

    verifyPayment();
  }, [searchParams, navigate]);

  return (
    <div className="subscription-success-container">
      <div className="subscription-success-card">
        {status === 'verifying' && (
          <>
            <div className="spinner"></div>
            <h2>Verifying Payment</h2>
            <p>{message}</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="success-icon">✓</div>
            <h2>Payment Successful!</h2>
            <p>{message}</p>
            {subscription && (
              <div className="subscription-details">
                <h3>{subscription.plan_name} Plan</h3>
                <p className="plan-feature">✓ {subscription.bid_credits} Bid Credits</p>
                <p className="plan-feature">✓ {subscription.proposals_per_month} Proposals per Month</p>
                <p className="plan-feature">✓ ${subscription.price_usd}/{subscription.billing_cycle}</p>
                <p className="redirect-message">Redirecting to your subscriptions...</p>
              </div>
            )}
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="error-icon">✕</div>
            <h2>Payment Verification Failed</h2>
            <p>{message}</p>
            <button 
              onClick={() => navigate('/freelancer/subscriptions')}
              className="btn-primary"
            >
              Back to Subscriptions
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default SubscriptionSuccess;
