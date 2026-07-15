import React, { useState, useEffect } from 'react';
import {
  getCurrentSubscription,
  getSubscriptionPlans,
  purchaseSubscription,
  cancelSubscription,
  getActiveSubscriptionSale,
} from '@/services/freelancerApi';
import { useCurrency } from '@/context/CurrencyContext';

// Plan badge colours consistent with brand palette
const PLAN_COLORS = {
  free:      { bg: '#f0f4ff', border: '#c8d8ff', badge: '#6b7cff' },
  starter:   { bg: '#f0fff4', border: '#b9f3cc', badge: '#28a745' },
  pro:       { bg: '#fff8e1', border: '#ffe082', badge: '#f5a623' },
  elite:     { bg: '#fce4ff', border: '#e1b0ff', badge: '#9b51e0' },
  unlimited: { bg: '#fff0f0', border: '#ffb3b3', badge: '#e53935' },
};

const FEATURE_LABELS = {
  priority_listing:    'Priority Listing',
  featured_bids:       'Featured Bids',
  quick_support:       'Quick Support',
  highlight_in_search: 'Highlight in Search',
  top_ranking:         'Top-tier Ranking',
  exclusive_badge:     'Exclusive Badge',
};

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getPlanPrice = (plan) => toNumber(plan?.price_usd ?? plan?.price, 0);
const getPlanBids = (plan) => toNumber(plan?.monthly_bids ?? plan?.bid_credits, 0);

function PlanBadge({ planType, planName }) {
  const colors = PLAN_COLORS[planType] || PLAN_COLORS.free;
  return (
    <span
      style={{
        display: 'inline-block',
        backgroundColor: colors.badge,
        color: '#fff',
        fontSize: '0.72rem',
        fontWeight: 700,
        padding: '2px 10px',
        borderRadius: 20,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
      }}
    >
      {planName}
    </span>
  );
}

function BidCreditBar({ used, total }) {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const color = pct >= 90 ? '#e53935' : pct >= 70 ? '#f5a623' : '#1d78d3';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <small className="text-muted">Used this month</small>
        <small style={{ fontWeight: 600, color }}>{used} / {total}</small>
      </div>
      <div style={{ background: '#e9ecef', borderRadius: 8, height: 8 }}>
        <div style={{ width: `${pct}%`, background: color, borderRadius: 8, height: '100%', transition: 'width 0.4s' }} />
      </div>
    </div>
  );
}

function BidStatsWidget({ currentSub }) {
  const total     = toNumber(currentSub?.bid_credits ?? currentSub?.monthly_bids, 10);
  const used      = toNumber(currentSub?.used_bid_credits, 0);
  const remaining = Math.max(total - used, 0);
  const pct       = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const color     = pct >= 90 ? '#e53935' : pct >= 70 ? '#f5a623' : '#14a800';
  const planName  = currentSub?.plan_name || 'Free';

  return (
    <div className="row mb-4">
      <div className="col-lg-12">
        <div
          className="card p-3"
          style={{ background: '#f5f8ff', border: '1px solid #d3e0ff', borderRadius: 10 }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: '1.15rem' }}>🎯</span>
              <span style={{ fontWeight: 700, fontSize: '0.97rem' }}>Bid Credits</span>
              <span
                style={{
                  background: '#e8eeff', color: '#1d78d3',
                  fontWeight: 600, fontSize: '0.75rem',
                  padding: '2px 10px', borderRadius: 20,
                }}
              >
                {planName}
              </span>
            </div>
            {currentSub?.end_date && (
              <small className="text-muted">
                Resets: {new Date(currentSub.end_date).toLocaleDateString()}
              </small>
            )}
          </div>

          <div className="d-flex gap-4 mb-3 flex-wrap">
            <div style={{ minWidth: 70 }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#14a800', lineHeight: 1 }}>
                {remaining.toLocaleString()}
              </div>
              <small className="text-muted">Remaining</small>
            </div>
            <div style={{ minWidth: 70 }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#1d78d3', lineHeight: 1 }}>
                {total.toLocaleString()}
              </div>
              <small className="text-muted">Total / Month</small>
            </div>
            <div style={{ minWidth: 70 }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 700, color: color, lineHeight: 1 }}>
                {used.toLocaleString()}
              </div>
              <small className="text-muted">Used</small>
            </div>
          </div>

          <div style={{ background: '#dde6ff', borderRadius: 8, height: 10 }}>
            <div
              style={{
                width: `${pct}%`, background: color,
                borderRadius: 8, height: '100%', transition: 'width 0.5s',
              }}
            />
          </div>
          <small className="text-muted mt-1 d-block">{Math.round(pct)}% used this month</small>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionsSection() {
  const { currency, symbol, rate, format } = useCurrency();
  const [currentSub, setCurrentSub]     = useState(null);
  const [plans, setPlans]               = useState([]);
  const [activeSale, setActiveSale]     = useState(null);
  const [isLoading, setIsLoading]       = useState(true);
  const [actionPlan, setActionPlan]     = useState(null); // plan_type being upgraded to
  const [cancelling, setCancelling]     = useState(false);
  const [toast, setToast]               = useState(null); // { type: 'success'|'error', msg }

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
    
    // Free plan - no payment needed
    if (plan.plan_type === 'free' || planPrice === 0) {
      // If user has a paid subscription, they need to cancel it first
      if (currentSub) {
        showToast('info', 'Please cancel your current subscription first. You will automatically return to the Free plan when it expires.');
        return;
      } else {
        // User already on free plan (no subscription)
        showToast('info', 'You are already on the Free plan.');
        return;
      }
    }
    
    setActionPlan(plan.plan_type);
    try {
      // Redirect to Stripe checkout
      const { url } = await purchaseSubscription(plan.plan_id, 'monthly', currency);
      
      if (url) {
        // Redirect to Stripe Checkout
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

  const handleAutoRenew = async (val) => {
    // TODO: Implement auto-renew toggle endpoint in backend
    showToast('info', 'Auto-renew settings will be available soon.');
    /*
    try {
      await updateAutoRenew(val);
      setCurrentSub(prev => ({ ...prev, auto_renew: val }));
      showToast('success', `Auto-renew ${val ? 'enabled' : 'disabled'}.`);
    } catch {
      showToast('error', 'Failed to update auto-renew setting.');
    }
    */
  };

  const isCurrent = (plan) => currentSub && currentSub.plan_type === plan.plan_type;
  const currentPlanType = currentSub ? currentSub.plan_type : 'free';

  if (isLoading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area"><h2>Subscription &amp; Membership</h2></div>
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

  return (
    <div className="dashboard__content hover-bgc-color">
      {/* Toast */}
      {toast && (
        <div
          className={`alert alert-${toast.type === 'success' ? 'success' : 'danger'} alert-dismissible`}
          style={{ position: 'sticky', top: 80, zIndex: 1050 }}
        >
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      {/* Header */}
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Subscription &amp; Membership</h2>
            <p className="text-muted">Choose the plan that fits your workflow.</p>
          </div>
        </div>
      </div>

      {activeSale && (
        <div className="row mb-4">
          <div className="col-lg-12">
            <div 
              className="alert alert-warning border-0 shadow-sm rounded-4 p-4 d-flex align-items-center justify-content-between flex-wrap gap-3"
              style={{ background: 'linear-gradient(135deg, #fff9e6 0%, #fff3cd 100%)', borderLeft: '5px solid #ffc107', borderRadius: '12px' }}
            >
              <div>
                <h5 className="alert-heading fw-bold mb-1" style={{ color: '#856404' }}>
                  🎉 {activeSale.sale_name} is LIVE!
                </h5>
                <p className="mb-0 text-dark" style={{ fontSize: '0.92rem' }}>
                  Enjoy a massive <strong>{parseFloat(activeSale.discount_percent)}% discount</strong> on all premium subscription plans.
                  {activeSale.condition_type === 'subscriber_count' && activeSale.subscriber_limit && (
                    <span> Only for the first <strong>{activeSale.subscriber_limit.toLocaleString()}</strong> subscribers!</span>
                  )}
                  {activeSale.condition_type === 'date' && activeSale.end_date && (
                    <span> Offer ends on <strong>{new Date(activeSale.end_date).toLocaleDateString()}</strong>.</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current plan summary */}
      {currentSub ? (
        <div className="row mb-4">
          <div className="col-lg-12">
            <div
              className="card p-4"
              style={{
                borderLeft: `4px solid ${PLAN_COLORS[currentSub.plan_type]?.badge || '#1d78d3'}`,
                background: PLAN_COLORS[currentSub.plan_type]?.bg || '#f8f9fa',
              }}
            >
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <h5 className="mb-0">Current Plan</h5>
                    <PlanBadge planType={currentSub.plan_type} planName={currentSub.plan_name} />
                  </div>
                  <p className="mb-1 text-muted" style={{ fontSize: '0.9rem' }}>
                    ${toNumber(currentSub.price ?? currentSub.price_usd).toFixed(2)}/month &nbsp;·&nbsp;
                    Expires: {new Date(currentSub.end_date).toLocaleDateString()}
                  </p>
                  <div style={{ maxWidth: 320 }}>
                    <BidCreditBar
                      used={toNumber(currentSub.used_bid_credits)}
                      total={toNumber(currentSub.bid_credits ?? currentSub.monthly_bids)}
                    />
                  </div>
                </div>
                <div className="d-flex gap-2 flex-wrap align-items-center">
                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="autoRenewSwitch"
                      checked={!!currentSub.auto_renew}
                      onChange={(e) => handleAutoRenew(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="autoRenewSwitch">Auto-renew</label>
                  </div>
                  {currentSub.plan_type !== 'free' && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={handleCancel}
                      disabled={cancelling}
                    >
                      {cancelling ? 'Cancelling…' : 'Cancel Plan'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="row mb-4">
          <div className="col-lg-12">
            <div className="alert alert-info">
              You are on the <strong>Free</strong> plan (10 bids / month). Upgrade to unlock more bids and features.
            </div>
          </div>
        </div>
      )}

      {/* Bid Credits Widget */}
      <BidStatsWidget currentSub={currentSub} />

      {/* Plan cards */}
      <div className="row g-3 mb-5">
        {plans.map((plan) => {
          const colors  = PLAN_COLORS[plan.plan_type] || PLAN_COLORS.free;
          const current = isCurrent(plan);
          const loading = actionPlan === plan.plan_type;
          const originalPrice = getPlanPrice(plan);
          let planPrice = originalPrice;
          let isDiscounted = false;
          if (activeSale && originalPrice > 0) {
            const discountFactor = (100 - parseFloat(activeSale.discount_percent)) / 100;
            planPrice = Math.round(originalPrice * discountFactor * 100) / 100;
            isDiscounted = true;
          }
          const monthlyBids = getPlanBids(plan);
          return (
            <div className="col-sm-6 col-xl-4" key={plan.plan_type}>
              <div
                className="card h-100"
                style={{
                  border: current ? `2px solid ${colors.badge}` : `1px solid ${colors.border}`,
                  background: current ? colors.bg : '#fff',
                  transition: 'box-shadow 0.2s',
                  boxShadow: current
                    ? `0 0 0 3px ${colors.badge}33, 0 6px 20px rgba(0,0,0,0.1)`
                    : 'none',
                }}
              >
                {current && (
                  <div
                    style={{
                      background: colors.badge,
                      color: '#fff',
                      textAlign: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '5px 0',
                      borderRadius: '4px 4px 0 0',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                    }}
                  >
                    ✓ Your Current Plan
                  </div>
                )}
                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <PlanBadge planType={plan.plan_type} planName={plan.plan_name} />
                    {current && <span className="badge bg-success">Active</span>}
                  </div>

                  <div className="mb-3">
                    {isDiscounted ? (
                      <>
                        <span style={{ textDecoration: 'line-through', color: '#6c757d', fontSize: '1.2rem', marginRight: '8px' }}>
                          {format(originalPrice)}
                        </span>
                        <span style={{ fontSize: '2rem', fontWeight: 700, color: colors.badge }}>
                          {format(planPrice)}
                        </span>
                      </>
                    ) : (
                      <span style={{ fontSize: '2rem', fontWeight: 700, color: colors.badge }}>
                        {planPrice === 0 ? 'Free' : format(planPrice)}
                      </span>
                    )}
                    {planPrice > 0 && <span className="text-muted" style={{ fontSize: '0.85rem' }}> / month</span>}
                  </div>

                  <ul className="list-unstyled mb-4 flex-grow-1" style={{ fontSize: '0.88rem' }}>
                    <li className="mb-1">
                      <strong>{monthlyBids.toLocaleString()}</strong> bids / month
                    </li>
                    <li className="mb-1 text-muted">{plan.benefits}</li>
                    {Object.entries(plan.features || {})
                      .filter(([k]) => k !== 'basic_profile')
                      .map(([key, val]) => (
                        <li key={key} className={val ? 'text-dark' : 'text-muted'} style={{ opacity: val ? 1 : 0.45 }}>
                          {val ? '✓' : '✗'}&nbsp;{FEATURE_LABELS[key] || key}
                        </li>
                      ))
                    }
                  </ul>

                  <button
                    className="btn w-100"
                    style={
                      current
                        ? { background: colors.badge, color: '#fff', opacity: 0.75, cursor: 'default' }
                        : { background: colors.badge, color: '#fff', border: 'none' }
                    }
                    disabled={current || loading || !!actionPlan}
                    onClick={() => handleSelect(plan)}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm me-1" role="status" />
                    ) : null}
                    {current 
                      ? 'Current Plan' 
                      : planPrice === 0 
                        ? 'Downgrade to Free' 
                        : activeSale 
                          ? `Subscribe (${activeSale.sale_name} ${parseFloat(activeSale.discount_percent)}% Off!)` 
                          : `Select ${plan.plan_name}`}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison table */}
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title mb-4">Plan Comparison</h5>
              <div className="table-responsive">
                <table className="table table-bordered align-middle text-center" style={{ fontSize: '0.88rem' }}>
                  <thead className="table-light">
                    <tr>
                      <th className="text-start" style={{ minWidth: 180 }}>Feature</th>
                      {plans.map(p => (
                        <th key={p.plan_type}>
                          <PlanBadge planType={p.plan_type} planName={p.plan_name} />
                          {p.plan_type === currentPlanType && (
                            <div style={{ fontSize: '0.7rem', color: '#28a745', fontWeight: 600 }}>▲ Active</div>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="text-start fw-semibold">Monthly Price (USD)</td>
                      {plans.map(p => (
                        <td key={p.plan_type}>{getPlanPrice(p) === 0 ? 'Free' : `$${getPlanPrice(p)}`}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="text-start fw-semibold">Monthly Bids</td>
                      {plans.map(p => <td key={p.plan_type}>{getPlanBids(p).toLocaleString()}</td>)}
                    </tr>
                    {Object.keys(FEATURE_LABELS).map(feat => (
                      <tr key={feat}>
                        <td className="text-start">{FEATURE_LABELS[feat]}</td>
                        {plans.map(p => (
                          <td key={p.plan_type}>
                            {p.features?.[feat]
                              ? <span style={{ color: '#28a745', fontWeight: 700 }}>✓</span>
                              : <span style={{ color: '#ccc' }}>✗</span>
                            }
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td className="text-start fw-semibold">Key Benefit</td>
                      {plans.map(p => <td key={p.plan_type} style={{ fontSize: '0.8rem' }}>{p.benefits}</td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
