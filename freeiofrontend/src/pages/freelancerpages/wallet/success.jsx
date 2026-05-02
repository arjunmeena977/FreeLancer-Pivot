import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { verifyWalletPayment } from '../../../services/freelancerApi';

export default function WalletSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Verifying your payment...');
  const [wallet, setWallet] = useState(null);
  const [amount, setAmount] = useState(null);

  useEffect(() => {
    const verify = async () => {
      const sessionId = searchParams.get('session_id');
      if (!sessionId) {
        setStatus('error');
        setMessage('Invalid payment session.');
        setTimeout(() => navigate('/freelancer/wallet'), 3000);
        return;
      }

      try {
        const data = await verifyWalletPayment(sessionId);
        if (data?.wallet) {
          setWallet(data.wallet);
          setAmount(parseFloat(data.transaction?.amount || 0));
          setStatus('success');
          setMessage('Funds added to your wallet successfully!');
          // Notify the header so it refreshes balance
          window.dispatchEvent(new CustomEvent('wallet:updated'));
          setTimeout(() => navigate('/freelancer/wallet'), 3000);
        } else {
          setStatus('error');
          setMessage('Payment verification failed. Please contact support.');
          setTimeout(() => navigate('/freelancer/wallet'), 5000);
        }
      } catch (err) {
        console.error('Wallet payment verification error:', err);
        setStatus('error');
        setMessage(err?.response?.data?.message || 'Verification failed. Please contact support.');
        setTimeout(() => navigate('/freelancer/wallet'), 5000);
      }
    };

    verify();
  }, [searchParams, navigate]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f8ff', padding: 20 }}>
      <div style={{ width: 'min(480px, 100%)', background: '#fff', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.12)', padding: '48px 40px', textAlign: 'center' }}>
        {status === 'verifying' && (
          <>
            <div className="spinner-border text-primary mb-4" style={{ width: 56, height: 56 }} role="status" />
            <h3 className="fw-bold mb-2">Verifying Payment</h3>
            <p className="text-muted">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#14a800', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 34, color: '#fff' }}>✓</div>
            <h3 className="fw-bold mb-2">Payment Successful!</h3>
            <p className="text-muted mb-3">{message}</p>
            {wallet && (
              <div style={{ background: '#f0fff4', border: '1px solid #b9f3cc', borderRadius: 10, padding: 20, marginBottom: 20 }}>
                {amount !== null && (
                  <div style={{ fontSize: '2rem', fontWeight: 700, color: '#14a800' }}>+${amount.toFixed(2)}</div>
                )}
                <div className="text-muted" style={{ fontSize: '0.88rem' }}>added to your wallet</div>
                <hr style={{ margin: '12px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span className="text-muted">New balance</span>
                  <span className="fw-bold text-success">${parseFloat(wallet.available_balance || 0).toFixed(2)}</span>
                </div>
              </div>
            )}
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>Redirecting to your wallet…</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#e53935', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 34, color: '#fff' }}>✕</div>
            <h3 className="fw-bold mb-2">Verification Failed</h3>
            <p className="text-muted mb-4">{message}</p>
            <button className="btn btn-primary" onClick={() => navigate('/freelancer/wallet')}>
              Back to Wallet
            </button>
          </>
        )}
      </div>
    </div>
  );
}
