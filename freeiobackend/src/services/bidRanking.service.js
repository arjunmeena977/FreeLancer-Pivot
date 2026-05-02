/**
 * Bid Ranking Algorithm (§6.2)
 *
 * Bids are scored on five weighted dimensions then sorted descending.
 *
 * Factor                  | Weight | Notes
 * ------------------------|--------|----------------------------------------------
 * Verified status (KYC)   | 20     | 20 pts if verified, 0 otherwise
 * Reviews & Rating        | 25     | rating / 5 × 15 + min(review_count, 50) / 50 × 10
 * Membership level        | 20     | unlimited 20, elite 16, pro 12, starter 8, free 4
 * Skill relevance         | 20     | matched_skills / required_skills × 20
 * Price & timeline fit    | 15     | budget fit 10 + timeline fit 5
 *
 * High-rating freelancers get priority visibility.
 */

const MEMBERSHIP_SCORES = {
  unlimited: 20,
  elite:     16,
  pro:       12,
  starter:    8,
  free:       4,
};

/**
 * Compute a 0-100 ranking score for a single bid row.
 *
 * @param {object} bid  – bid row enriched with ranking fields from the query
 * @param {object} ctx  – context: { budget_min, budget_max, fixed_budget, budget_type, skills_required }
 * @returns {number} score 0-100
 */
export function computeBidScore(bid, ctx) {
  let score = 0;

  // 1. Verified status — 20 pts
  if (bid.is_verified) score += 20;

  // 2. Reviews & Rating — 25 pts
  const rating = Number(bid.rating) || 0;
  const reviews = Number(bid.review_count) || 0;
  score += (rating / 5) * 15;                       // up to 15
  score += (Math.min(reviews, 50) / 50) * 10;       // up to 10

  // 3. Membership level — 20 pts
  const plan = (bid.plan_type || "free").toLowerCase();
  score += MEMBERSHIP_SCORES[plan] ?? 4;

  // 4. Skill relevance — 20 pts
  const requiredSkills = ctx.skills_required || [];
  if (requiredSkills.length > 0) {
    const matchedSkills = Number(bid.matched_skill_count) || 0;
    score += (matchedSkills / requiredSkills.length) * 20;
  } else {
    // no required skills → neutral, give partial credit
    score += 10;
  }

  // 5. Price & timeline fit — 15 pts
  score += priceFit(bid, ctx);  // up to 10
  score += timelineFit(bid);    // up to 5

  return Math.round(score * 100) / 100;
}

function priceFit(bid, ctx) {
  const amount = Number(bid.amount) || 0;
  if (ctx.budget_type === "fixed") {
    const budget = Number(ctx.fixed_budget) || 0;
    if (budget <= 0) return 5; // no budget set → neutral
    const ratio = amount / budget;
    if (ratio <= 1) return 10;       // at or under budget
    if (ratio <= 1.15) return 7;     // up to 15% over
    if (ratio <= 1.3) return 4;      // up to 30% over
    return 1;
  }

  const min = Number(ctx.budget_min) || 0;
  const max = Number(ctx.budget_max) || 0;
  if (max <= 0 && min <= 0) return 5;
  if (amount <= max && amount >= min) return 10;
  if (amount < min) return 7;
  // over max
  const over = max > 0 ? amount / max : 2;
  if (over <= 1.15) return 6;
  if (over <= 1.3) return 3;
  return 1;
}

function timelineFit(bid) {
  const days = Number(bid.delivery_time) || 0;
  if (days <= 0) return 2;  // not specified → neutral-low
  if (days <= 7) return 5;
  if (days <= 14) return 4;
  if (days <= 30) return 3;
  if (days <= 60) return 2;
  return 1;
}

/**
 * Rank an array of bids in-place. Mutates the array order and adds
 * `rank_score`, `rank_position`, `is_verified`, `plan_type`, `matched_skill_count`
 * fields to each bid object.
 *
 * @param {object[]} bids  – bid rows with ranking columns from enhanced query
 * @param {object}   ctx   – project budget/skills context
 * @returns {object[]} the same array, sorted by rank_score DESC
 */
export function rankBids(bids, ctx) {
  for (const bid of bids) {
    bid.rank_score = computeBidScore(bid, ctx);
  }

  bids.sort((a, b) => b.rank_score - a.rank_score);

  bids.forEach((bid, idx) => {
    bid.rank_position = idx + 1;
  });

  return bids;
}
