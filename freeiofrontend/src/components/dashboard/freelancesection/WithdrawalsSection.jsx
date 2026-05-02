import React, { useState } from 'react';

export default function WithdrawalsSection() {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [amount, setAmount] = useState('');
  const [details, setDetails] = useState({
    paypal: { email: '' },
    stripe: { bankAccount: '' },
    razorpay: { accountNumber: '', ifsc: '' },
    bank: { accountNumber: '', ifsc: '', accountName: '' }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('');

    try {
      // Replace with your actual API endpoint
      const response = await fetch('/api/withdrawals/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: selectedMethod,
          amount: parseFloat(amount),
          details: details[selectedMethod]
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        setStatus('Withdrawal request submitted successfully!');
        // Reset form
        setSelectedMethod('');
        setAmount('');
        setDetails({
          paypal: { email: '' },
          stripe: { bankAccount: '' },
          razorpay: { accountNumber: '', ifsc: '' },
          bank: { accountNumber: '', ifsc: '', accountName: '' }
        });
      } else {
        setStatus(result.error || 'Withdrawal request failed.');
      }
    } catch (error) {
      setStatus('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateDetails = (field, value) => {
    setDetails(prev => ({
      ...prev,
      [selectedMethod]: { ...prev[selectedMethod], [field]: value }
    }));
  };

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Withdrawals</h2>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-8 mx-auto">
          {status && (
            <div className={`alert ${status.includes('successfully') ? 'alert-success' : 'alert-danger'} mb-4`}>
              {status}
            </div>
          )}

          <form onSubmit={handleSubmit} className="card p-4">
            <div className="mb-4">
              <label className="form-label">Withdrawal Amount ($)</label>
              <input
                type="number"
                className="form-control"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="10"
                step="0.01"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Select Payout Method</label>
              <div className="d-flex flex-wrap gap-2">
                {['paypal', 'stripe', 'razorpay', 'bank'].map(method => (
                  <div key={method} className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      id={method}
                      value={method}
                      checked={selectedMethod === method}
                      onChange={(e) => setSelectedMethod(e.target.value)}
                      required
                      disabled={isSubmitting}
                    />
                    <label className="form-check-label" htmlFor={method}>
                      {method.charAt(0).toUpperCase() + method.slice(1)}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {selectedMethod === 'paypal' && (
              <div className="mb-4">
                <label className="form-label">PayPal Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={details.paypal.email}
                  onChange={(e) => updateDetails('email', e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
            )}

            {selectedMethod === 'stripe' && (
              <div className="mb-4">
                <label className="form-label">Stripe Bank Account ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={details.stripe.bankAccount}
                  onChange={(e) => updateDetails('bankAccount', e.target.value)}
                  placeholder="e.g., ba_xxx"
                  required
                  disabled={isSubmitting}
                />
              </div>
            )}

            {selectedMethod === 'razorpay' && (
              <div className="mb-4">
                <label className="form-label">Razorpay Account Number</label>
                <input
                  type="text"
                  className="form-control mb-2"
                  value={details.razorpay.accountNumber}
                  onChange={(e) => updateDetails('accountNumber', e.target.value)}
                  required
                  disabled={isSubmitting}
                />
                <label className="form-label">IFSC Code</label>
                <input
                  type="text"
                  className="form-control"
                  value={details.razorpay.ifsc}
                  onChange={(e) => updateDetails('ifsc', e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
            )}

            {selectedMethod === 'bank' && (
              <div className="mb-4">
                <label className="form-label">Account Number</label>
                <input
                  type="text"
                  className="form-control mb-2"
                  value={details.bank.accountNumber}
                  onChange={(e) => updateDetails('accountNumber', e.target.value)}
                  required
                  disabled={isSubmitting}
                />
                <div className="row">
                  <div className="col-md-6">
                    <label className="form-label">IFSC Code</label>
                    <input
                      type="text"
                      className="form-control"
                      value={details.bank.ifsc}
                      onChange={(e) => updateDetails('ifsc', e.target.value)}
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Account Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={details.bank.accountName}
                      onChange={(e) => updateDetails('accountName', e.target.value)}
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={!selectedMethod || !amount || isSubmitting}
            >
              {isSubmitting ? 'Processing...' : 'Request Payout'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
