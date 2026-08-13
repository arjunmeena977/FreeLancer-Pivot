import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getCurrentSubscription,
  getSubscriptionPlans,
  purchaseSubscription,
  cancelSubscription,
  getActiveSubscriptionSale,
} from '@/services/freelancerApi';
import { useCurrency } from '@/context/CurrencyContext';
import ProductPlansBanner from '@/components/section/ProductPlansBanner';
import CloudStorageImportBar from '@/components/common/CloudStorageImportBar';

// Freelancer.com style Plan Configuration with Complete Feature Lists
const PLAN_CONFIG = {
  free: {
    displayName: 'Free',
    hexagonColor: '#0070e0',
    skills: 10,
    bids: 10,
    isPopular: false,
    features: [
      { bold: '10', text: ' Bids per month' },
      { bold: '10', text: ' Skills' },
      { text: 'Unlock rewards' },
      { bold: 'Unlimited', text: ' project bookmarks' },
    ],
  },
  starter: {
    displayName: 'Basic',
    hexagonColor: '#0070e0',
    skills: 50,
    bids: 50,
    isPopular: false,
    features: [
      { bold: '50', text: ' Bids per month' },
      { bold: '50', text: ' Skills' },
      { text: 'Unlock rewards' },
      { bold: 'Unlimited', text: ' project bookmarks' },
      { text: 'Preferred Freelancer eligible*' },
      { text: 'Custom cover photo' },
      { bold: '1', text: ' entry per contest' },
      { bold: '3', text: ' Free highlighted contest entries / month' },
      { bold: '12', text: ' Free sealed contest entries / month' },
      { bold: '5', text: ' Employer followings' },
    ],
  },
  pro: {
    displayName: 'Plus',
    hexagonColor: '#0070e0',
    skills: 80,
    bids: 100,
    isPopular: true,
    trialText: 'Try one month FREE',
    buttonText: 'Start Free Trial',
    features: [
      { bold: '100', text: ' Bids per month' },
      { bold: '80', text: ' Skills' },
      { text: 'Client Engagement' },
      { text: 'Daily withdrawal requests' },
      { text: 'Unlock rewards' },
      { bold: 'Unlimited', text: ' project bookmarks' },
      { text: 'Preferred Freelancer eligible*' },
      { text: 'Custom cover photo' },
      { bold: '2', text: ' entries per contest' },
      { bold: '5', text: ' Free highlighted contest entries / month' },
      { bold: '25', text: ' Free sealed contest entries / month' },
      { bold: '10', text: ' Employer followings' },
      { bold: '5', text: ' External invoices' },
      { text: 'Project extensions' },
      { text: 'High value project bidding*' },
    ],
  },
  elite: {
    displayName: 'Professional',
    hexagonColor: '#f5a623', // Orange
    skills: 100,
    bids: 300,
    isPopular: false,
    features: [
      { bold: '300', text: ' Bids per month' },
      { bold: '100', text: ' Skills' },
      { text: 'Client Engagement' },
      { text: 'Bid Insights' },
      { text: 'Daily withdrawal requests' },
      { text: 'Unlock rewards' },
      { bold: 'Unlimited', text: ' project bookmarks' },
      { text: 'Preferred Freelancer eligible*' },
      { text: 'Custom cover photo' },
      { bold: 'Unlimited', text: ' entries per contest' },
      { bold: '15', text: ' Free highlighted contest entries / month' },
      { bold: '75', text: ' Free sealed contest entries / month' },
      { bold: '20', text: ' Employer followings' },
      { bold: '15', text: ' External invoices' },
      { text: 'Project extensions' },
      { text: 'High value project bidding*' },
    ],
  },
  unlimited: {
    displayName: 'Premier',
    hexagonColor: '#d4a017', // Gold/Yellow
    skills: 400,
    bids: 1500,
    isPopular: false,
    features: [
      { bold: '1500', text: ' Bids per month' },
      { bold: '400', text: ' Skills' },
      { text: 'Client Engagement' },
      { text: 'Bid Insights' },
      { text: 'Daily withdrawal requests' },
      { text: 'Unlock rewards' },
      { bold: 'Unlimited', text: ' project bookmarks' },
      { text: 'Preferred Freelancer eligible*' },
      { text: 'Custom cover photo' },
      { bold: 'Unlimited', text: ' entries per contest' },
      { bold: '30', text: ' Free highlighted contest entries / month' },
      { bold: '150', text: ' Free sealed contest entries / month' },
      { bold: 'Unlimited', text: ' Employer followings' },
      { bold: 'Unlimited', text: ' External invoices' },
      { text: 'Project extensions' },
      { text: 'High value project bidding*' },
    ],
  },
};

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getPlanPrice = (plan) => toNumber(plan?.price_usd ?? plan?.price, 0);

// Hexagonal SVG Icon matching Freelancer logo style
function PlanHexagonIcon({ color = '#0070e0' }) {
  return (
    <svg width="44" height="48" viewBox="0 0 48 54" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto' }}>
      <path
        d="M24 2L44.7846 14V38L24 50L3.21539 38V14L24 2Z"
        fill={color}
      />
      {/* Origami bird logo inside hexagon */}
      <path
        d="M16 20L28 14L24 25L33 22L20 35L22 26L16 20Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

// Bid Stats Widget for Active Subscriptions
function BidStatsWidget({ currentSub }) {
  const total     = toNumber(currentSub?.bid_credits ?? currentSub?.monthly_bids, 10);
  const used      = toNumber(currentSub?.used_bid_credits, 0);
  const remaining = Math.max(total - used, 0);
  const pct       = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const color     = pct >= 90 ? '#e53935' : pct >= 70 ? '#f5a623' : '#0070e0';
  const planName  = currentSub?.plan_name || 'Free';

  return (
    <div className="row mb-4">
      <div className="col-lg-12">
        <div
          className="card p-3 shadow-sm"
          style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8 }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: '1.2rem' }}>🎯</span>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#001e00' }}>Bid Credits Summary</span>
              <span
                style={{
                  background: '#f0f4ff', color: '#0070e0',
                  fontWeight: 700, fontSize: '0.75rem',
                  padding: '3px 12px', borderRadius: 12,
                  border: '1px solid #cce0ff'
                }}
              >
                {planName} Plan
              </span>
            </div>
            {currentSub?.end_date && (
              <small className="text-muted" style={{ fontSize: '0.82rem' }}>
                Renewal Date: <strong>{new Date(currentSub.end_date).toLocaleDateString()}</strong>
              </small>
            )}
          </div>

          <div className="d-flex gap-4 mb-3 flex-wrap">
            <div style={{ minWidth: 90 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#00875a', lineHeight: 1.2 }}>
                {remaining.toLocaleString()}
              </div>
              <small className="text-muted" style={{ fontSize: '0.8rem' }}>Remaining Bids</small>
            </div>
            <div style={{ minWidth: 90 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0070e0', lineHeight: 1.2 }}>
                {total.toLocaleString()}
              </div>
              <small className="text-muted" style={{ fontSize: '0.8rem' }}>Monthly Allowance</small>
            </div>
            <div style={{ minWidth: 90 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: color, lineHeight: 1.2 }}>
                {used.toLocaleString()}
              </div>
              <small className="text-muted" style={{ fontSize: '0.8rem' }}>Used Bids</small>
            </div>
          </div>

          <div style={{ background: '#edf2f7', borderRadius: 6, height: 8 }}>
            <div
              style={{
                width: `${pct}%`, background: color,
                borderRadius: 6, height: '100%', transition: 'width 0.5s',
              }}
            />
          </div>
          <small className="text-muted mt-1 d-block" style={{ fontSize: '0.78rem' }}>{Math.round(pct)}% of monthly bids consumed</small>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionsSection() {
  const { t } = useTranslation();
  const { currency, symbol, rate, format } = useCurrency();
  const [currentSub, setCurrentSub]     = useState(null);
  const [plans, setPlans]               = useState([]);
  const [activeSale, setActiveSale]     = useState(null);
  const [isLoading, setIsLoading]       = useState(true);
  const [billingCycle, setBillingCycle] = useState('annual'); // 'monthly' | 'annual'
  const [actionPlan, setActionPlan]     = useState(null);
  const [cancelling, setCancelling]     = useState(false);
  const [toast, setToast]               = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setIsLoading(true);
    try {
      const [sub, allPlans, saleRes] = await Promise.all([
        getCurrentSubscription(),
        getSubscriptionPlans(),
        getActiveSubscriptionSale().catch(() => null),
      ]);
      setCurrentSub(sub && sub.subscription_id ? sub : null);
      setPlans(Array.isArray(allPlans) ? allPlans : []);
      setActiveSale(saleRes?.success ? saleRes.data?.sale : null);
    } catch (err) {
      console.error('Failed to load subscription data:', err);
      showToast('error', 'Failed to load subscription data.');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSelect = async (plan) => {
    if (isCurrent(plan)) return;
    const planPrice = getPlanPrice(plan);

    if (plan.plan_type === 'free' || planPrice === 0) {
      if (currentSub && currentSub.plan_type !== 'free') {
        showToast('info', 'Please cancel your current subscription first. You will automatically return to the Free plan when it expires.');
        return;
      } else {
        showToast('info', 'You are currently on the Free plan.');
        return;
      }
    }

    setActionPlan(plan.plan_type);
    try {
      const { url } = await purchaseSubscription(plan.plan_id, billingCycle, currency);
      if (url) {
        window.location.href = url;
      } else {
        showToast('error', 'Failed to create checkout session');
        setActionPlan(null);
      }
    } catch (err) {
      showToast('error', err?.response?.data?.message || err.message || 'Failed to start checkout. Please try again.');
      setActionPlan(null);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription?')) return;
    setCancelling(true);
    try {
      await cancelSubscription();
      showToast('success', 'Subscription cancelled.');
      await load();
    } catch (err) {
      showToast('error', err?.response?.data?.error || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  const isCurrent = (plan) => currentSub && currentSub.plan_type === plan.plan_type;

  if (isLoading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb30">
          <div className="col-lg-12">
            <div className="dashboard_title_area"><h2>Subscriptions &amp; Membership</h2></div>
          </div>
        </div>
        <div className="row">
          <div className="col-12 text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Ensure plans are sorted in tier order (free, starter, pro, elite, unlimited)
  const tierOrder = ['free', 'starter', 'pro', 'elite', 'unlimited'];
  const sortedPlans = [...plans].sort(
    (a, b) => tierOrder.indexOf(a.plan_type) - tierOrder.indexOf(b.plan_type)
  );

  return (
    <div className="dashboard__content hover-bgc-color" style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Toast Notification */}
      {toast && (
        <div
          className={`alert alert-${toast.type === 'success' ? 'success' : toast.type === 'info' ? 'info' : 'danger'} alert-dismissible shadow-sm`}
          style={{ position: 'sticky', top: 80, zIndex: 1050, borderRadius: 8 }}
        >
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      {/* Translatable Product Plans Banner */}
      <ProductPlansBanner />

      {/* Top Header with Billing Toggle */}
      <div className="d-flex flex-wrap align-items-center justify-content-between pb30 gap-3">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#0d1216', fontSize: '1.65rem' }}>Membership Plans</h2>
          <p className="text-muted mb-0" style={{ fontSize: '0.92rem' }}>
            Upgrade your membership to get more bids, unlock premium skills, and boost your earnings.
          </p>
        </div>

        {/* Billing Type Toggle Switch */}
        <div className="d-flex align-items-center bg-white p-2 rounded-3 border shadow-sm" style={{ gap: 12 }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#4a5568' }}>Billing Type:</span>
          <div className="d-flex align-items-center gap-2">
            <span
              style={{
                fontSize: '0.88rem',
                fontWeight: billingCycle === 'monthly' ? 700 : 500,
                color: billingCycle === 'monthly' ? '#0070e0' : '#718096',
                cursor: 'pointer',
              }}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </span>
            <div className="form-check form-switch mb-0 p-0 d-flex align-items-center">
              <input
                className="form-check-input m-0 cursor-pointer"
                type="checkbox"
                role="switch"
                id="billingCycleToggle"
                checked={billingCycle === 'annual'}
                onChange={(e) => setBillingCycle(e.target.checked ? 'annual' : 'monthly')}
                style={{ width: 42, height: 22, cursor: 'pointer' }}
              />
            </div>
            <span
              style={{
                fontSize: '0.88rem',
                fontWeight: billingCycle === 'annual' ? 700 : 500,
                color: billingCycle === 'annual' ? '#0070e0' : '#718096',
                cursor: 'pointer',
              }}
              onClick={() => setBillingCycle('annual')}
            >
              Annual
            </span>
          </div>
        </div>
      </div>

      {/* Sale / Promotion Banner */}
      {activeSale && (
        <div className="row mb-4">
          <div className="col-lg-12">
            <div 
              className="alert border-0 shadow-sm p-3 d-flex align-items-center justify-content-between flex-wrap gap-3"
              style={{ background: 'linear-gradient(135deg, #e6f4ff 0%, #cce7ff 100%)', borderLeft: '4px solid #0070e0', borderRadius: '8px' }}
            >
              <div>
                <h6 className="fw-bold mb-1" style={{ color: '#004085' }}>
                  🎉 {activeSale.sale_name} is LIVE!
                </h6>
                <p className="mb-0 text-dark" style={{ fontSize: '0.88rem' }}>
                  Enjoy a massive <strong>{parseFloat(activeSale.discount_percent)}% discount</strong> on all premium membership plans.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current Subscription Status Bar */}
      {currentSub && (
        <div className="row mb-4">
          <div className="col-lg-12">
            <div
              className="card p-3 shadow-sm"
              style={{
                borderLeft: '4px solid #0070e0',
                background: '#f8fafc',
                borderRadius: 8,
              }}
            >
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <span className="badge bg-primary mb-1" style={{ fontSize: '0.75rem', fontWeight: 600 }}>Active Subscription</span>
                  <h5 className="mb-0 fw-bold" style={{ fontSize: '1.1rem' }}>{currentSub.plan_name} Plan</h5>
                  <small className="text-muted">
                    Renews/Expires on {new Date(currentSub.end_date).toLocaleDateString()}
                  </small>
                </div>
                {currentSub.plan_type !== 'free' && (
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={handleCancel}
                    disabled={cancelling}
                    style={{ borderRadius: 6, fontWeight: 600 }}
                  >
                    {cancelling ? 'Cancelling…' : 'Cancel Subscription'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bid Stats Widget */}
      <BidStatsWidget currentSub={currentSub} />

      {/* Membership Plan Cards (Freelancer.com Grid Layout) */}
      <div className="row g-3 mb-5 align-items-stretch">
        {sortedPlans.map((plan) => {
          const cfg = PLAN_CONFIG[plan.plan_type] || PLAN_CONFIG.starter;
          const current = isCurrent(plan);
          const loading = actionPlan === plan.plan_type;
          
          const rawPrice = getPlanPrice(plan);
          
          // Calculate pricing according to billing cycle & sales
          let monthlyRate = rawPrice;
          let annualDiscountFactor = 1;

          // Standard Freelancer ~20% annual discount if annual mode is active
          if (billingCycle === 'annual' && rawPrice > 0) {
            annualDiscountFactor = 0.8; // 20% savings on annual
          }

          if (activeSale && rawPrice > 0) {
            const saleFactor = (100 - parseFloat(activeSale.discount_percent)) / 100;
            annualDiscountFactor *= saleFactor;
          }

          monthlyRate = Math.round(rawPrice * annualDiscountFactor * 100) / 100;
          const annualBilled = Math.round(monthlyRate * 12 * 100) / 100;
          const fullAnnualPrice = Math.round(rawPrice * 12 * 100) / 100;
          const annualSavings = Math.max(fullAnnualPrice - annualBilled, 0);

          const isPlusFeatured = plan.plan_type === 'pro';

          return (
            <div className="col-sm-6 col-lg-4 col-xl" key={plan.plan_type} style={{ minWidth: '230px' }}>
              <div
                className="card h-100 d-flex flex-column text-center bg-white"
                style={{
                  border: isPlusFeatured ? '2px solid #0070e0' : '1px solid #e2e8f0',
                  borderRadius: 8,
                  boxShadow: isPlusFeatured ? '0 8px 24px rgba(0, 112, 224, 0.12)' : '0 2px 8px rgba(0,0,0,0.03)',
                  position: 'relative',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
              >
                {/* Popular / Current Badge Header */}
                {current ? (
                  <div
                    style={{
                      background: '#00875a',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '4px 0',
                      borderRadius: '6px 6px 0 0',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                    }}
                  >
                    ✓ Your Current Plan
                  </div>
                ) : isPlusFeatured ? (
                  <div
                    style={{
                      background: '#0070e0',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '4px 0',
                      borderRadius: '6px 6px 0 0',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Recommended
                  </div>
                ) : null}

                <div className="card-body p-4 d-flex flex-column">
                  {/* Hexagon SVG Icon */}
                  <div className="mb-3 pt-2">
                    <PlanHexagonIcon color={cfg.hexagonColor} />
                  </div>

                  {/* Plan Display Title */}
                  <h4 className="fw-bold mb-3" style={{ fontSize: '1.25rem', color: '#1e293b' }}>
                    {cfg.displayName}
                  </h4>

                  {/* Price Section */}
                  <div className="mb-3" style={{ minHeight: 74 }}>
                    {rawPrice === 0 ? (
                      <div className="d-flex align-items-center justify-content-center" style={{ height: 48 }}>
                        <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b' }}>Free</span>
                      </div>
                    ) : (
                      <>
                        <div className="d-flex align-items-baseline justify-content-center gap-1">
                          <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>
                            {format(monthlyRate)}
                          </span>
                          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
                            / month
                          </span>
                        </div>

                        {/* Subtext: Annual breakdown & Savings Tag */}
                        {billingCycle === 'annual' ? (
                          <div className="mt-1">
                            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                              {format(annualBilled)} billed annually
                            </div>
                            {annualSavings > 0 && (
                              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#00875a' }}>
                                You save {format(annualSavings)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="mt-1" style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Billed monthly
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Action Button & Trial Label */}
                  <div className="mb-4">
                    {cfg.trialText && !current && (
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#00875a', marginBottom: 6 }}>
                        {cfg.trialText}
                      </div>
                    )}
                    <button
                      className="btn w-100 py-2 px-3"
                      style={{
                        backgroundColor: current
                          ? '#e2e8f0'
                          : isPlusFeatured
                          ? '#00875a' // Vibrant green for free trial button on Plus plan
                          : '#0070e0', // Freelancer primary blue
                        color: current ? '#64748b' : '#ffffff',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        borderRadius: 6,
                        border: 'none',
                        transition: 'opacity 0.2s',
                        boxShadow: current ? 'none' : '0 2px 6px rgba(0,0,0,0.08)',
                      }}
                      disabled={current || loading || !!actionPlan}
                      onClick={() => handleSelect(plan)}
                    >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm me-1" role="status" />
                      ) : null}
                      {current
                        ? 'Current Plan'
                        : isPlusFeatured
                        ? cfg.buttonText || 'Start Free Trial'
                        : 'Upgrade'}
                    </button>
                  </div>

                  {/* Complete Feature Checklist */}
                  <div className="text-start border-top pt-3 flex-grow-1">
                    <ul className="list-unstyled mb-0" style={{ fontSize: '0.85rem' }}>
                      {cfg.features.map((feat, idx) => (
                        <li key={idx} className="mb-2 d-flex align-items-start gap-2" style={{ lineHeight: 1.35 }}>
                          <span style={{ color: '#0070e0', fontWeight: 900, fontSize: '0.95rem', lineHeight: 1.2, marginTop: 1 }}>✔</span>
                          <span style={{ color: '#334155' }}>
                            {feat.bold ? <strong>{feat.bold}</strong> : null}
                            {feat.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info / Guarantee Note */}
      <div className="row mt-4 pt-3">
        <div className="col-lg-12 text-center">
          <div
            className="d-inline-block px-4 py-2 rounded-3 bg-light border border-light-subtle shadow-sm"
            style={{ fontSize: '0.88rem', color: '#475569', fontWeight: 500 }}
          >
            {t
              ? t(
                  'banner.cancelNotice',
                  '🔒 Cancel or change your subscription plan at any time with no extra fees. Bids reset automatically at the beginning of each billing cycle.'
                )
              : '🔒 Cancel or change your subscription plan at any time with no extra fees. Bids reset automatically at the beginning of each billing cycle.'}
          </div>
        </div>
      </div>
    </div>
  );
}
