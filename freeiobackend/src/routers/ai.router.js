import express from 'express';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { requireAdminRole } from '../middlewares/admin.middleware.js';
import * as aiController from '../controllers/ai.controller.js';

const router = express.Router();

// ============================================================================
// Feature 1: AI Matchmaking Routes
// ============================================================================

/**
 * GET /api/ai/matchmaking/suggestions
 * Get AI-generated project suggestions for freelancer
 * AUTH: Freelancer only
 */
router.get(
  '/matchmaking/suggestions',
  authenticateToken,
  aiController.getProjectSuggestions
);

/**
 * POST /api/ai/matchmaking/refresh
 * Generate fresh AI project suggestions
 * AUTH: Freelancer only
 */
router.post(
  '/matchmaking/refresh',
  authenticateToken,
  aiController.refreshSuggestions
);

/**
 * POST /api/ai/matchmaking/dismiss/:projectId
 * Dismiss a project suggestion
 * AUTH: Freelancer only
 */
router.post(
  '/matchmaking/dismiss/:projectId',
  authenticateToken,
  aiController.dismissSuggestion
);

// ============================================================================
// Feature 2: AI Proposal Assistant Routes
// ============================================================================

/**
 * POST /api/ai/proposal/generate
 * Generate AI proposal for a project
 * AUTH: Freelancer only
 * BODY: { projectId: "uuid" }
 */
router.post(
  '/proposal/generate',
  authenticateToken,
  aiController.generateProposal
);

/**
 * POST /api/ai/proposal/improve
 * Improve existing proposal with AI
 * AUTH: Freelancer only
 * BODY: { proposal: "text" }
 */
router.post(
  '/proposal/improve',
  authenticateToken,
  aiController.improveProposal
);

// ============================================================================
// Feature 3: Skill-Based Ranking Routes
// ============================================================================

/**
 * GET /api/ai/ranking/my-score
 * Get current user's ranking score
 * AUTH: Freelancer only
 */
router.get(
  '/ranking/my-score',
  authenticateToken,
  aiController.getMyRanking
);

/**
 * POST /api/ai/ranking/refresh
 * Refresh current user's ranking score
 * AUTH: Freelancer only
 */
router.post(
  '/ranking/refresh',
  authenticateToken,
  aiController.refreshMyScore
);

/**
 * GET /api/ai/ranking/top-freelancers
 * Get top-ranked freelancers (public or authenticated)
 * AUTH: Optional (works for all users)
 * QUERY: ?category=string&limit=number&minScore=number&sortBy=string
 */
router.get(
  '/ranking/top-freelancers',
  aiController.getTopFreelancers
);

// ============================================================================
// Feature 4: AI Verification Routes
// ============================================================================

/**
 * POST /api/ai/verification/verify-profile
 * Verify current user's profile
 * AUTH: Any authenticated user
 */
router.post(
  '/verification/verify-profile',
  authenticateToken,
  aiController.verifyMyProfile
);

/**
 * POST /api/ai/verification/verify-project
 * Verify a project
 * AUTH: Project owner or admin
 * BODY: { projectId: "uuid" }
 */
router.post(
  '/verification/verify-project',
  authenticateToken,
  aiController.verifyProject
);

/**
 * GET /api/ai/verification/alerts
 * Get verification alerts
 * AUTH: Admin only
 * QUERY: ?type=string&status=string&limit=number&minConfidence=number
 */
router.get(
  '/verification/alerts',
  authenticateToken,
  requireAdminRole(),
  aiController.getVerificationAlerts
);

/**
 * PATCH /api/ai/verification/alerts/:verificationId
 * Update verification alert status
 * AUTH: Admin only
 * BODY: { status: "approved" | "rejected" | "flagged" }
 */
router.patch(
  '/verification/alerts/:verificationId',
  authenticateToken,
  requireAdminRole(),
  aiController.updateVerificationStatus
);

export default router;
