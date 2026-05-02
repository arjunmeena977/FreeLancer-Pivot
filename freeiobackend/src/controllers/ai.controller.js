import aiMatchmakingService from '../services/ai-matchmaking.service.js';
import aiProposalService from '../services/ai-proposal.service.js';
import aiRankingService from '../services/ai-ranking.service.js';
import aiVerificationService from '../services/ai-verification.service.js';

/**
 * AI Controller
 * Handles all AI-powered smart system endpoints
 */

// ============================================================================
// Feature 1: AI Matchmaking
// ============================================================================

/**
 * Get AI-generated project suggestions for freelancer
 * GET /api/ai/matchmaking/suggestions
 */
export const getProjectSuggestions = async (req, res) => {
  try {
    const freelancerId = req.user.user_id;
    const { limit = 10 } = req.query;

    const suggestions = await aiMatchmakingService.getMatches(freelancerId, parseInt(limit));

    res.status(200).json({
      success: true,
      count: suggestions.length,
      data: suggestions
    });
  } catch (error) {
    console.error('Error getting project suggestions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get project suggestions',
      error: error.message
    });
  }
};

/**
 * Generate fresh AI project suggestions
 * POST /api/ai/matchmaking/refresh
 */
export const refreshSuggestions = async (req, res) => {
  try {
    const freelancerId = req.user.user_id;

    const result = await aiMatchmakingService.generateMatches(freelancerId);

    res.status(200).json({
      success: true,
      message: 'Project suggestions refreshed',
      data: result
    });
  } catch (error) {
    console.error('Error refreshing suggestions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh suggestions',
      error: error.message
    });
  }
};

/**
 * Dismiss a project suggestion
 * POST /api/ai/matchmaking/dismiss/:projectId
 */
export const dismissSuggestion = async (req, res) => {
  try {
    const freelancerId = req.user.user_id;
    const { projectId } = req.params;

    await aiMatchmakingService.dismissMatch(freelancerId, projectId);

    res.status(200).json({
      success: true,
      message: 'Suggestion dismissed'
    });
  } catch (error) {
    console.error('Error dismissing suggestion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to dismiss suggestion',
      error: error.message
    });
  }
};

// ============================================================================
// Feature 2: AI Proposal Assistant
// ============================================================================

/**
 * Generate AI proposal for a project
 * POST /api/ai/proposal/generate
 */
export const generateProposal = async (req, res) => {
  try {
    const freelancerId = req.user.user_id;
    const { projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required'
      });
    }

    const proposal = await aiProposalService.generateProposal(freelancerId, projectId);

    res.status(200).json({
      success: true,
      message: 'Proposal generated successfully',
      data: proposal
    });
  } catch (error) {
    console.error('Error generating proposal:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate proposal',
      error: error.message
    });
  }
};

/**
 * Improve existing proposal with AI
 * POST /api/ai/proposal/improve
 */
export const improveProposal = async (req, res) => {
  try {
    const { proposal } = req.body;

    if (!proposal) {
      return res.status(400).json({
        success: false,
        message: 'Proposal text is required'
      });
    }

    const improved = await aiProposalService.improveProposal(proposal);

    res.status(200).json({
      success: true,
      message: 'Proposal improved successfully',
      data: improved
    });
  } catch (error) {
    console.error('Error improving proposal:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to improve proposal',
      error: error.message
    });
  }
};

// ============================================================================
// Feature 3: Skill-Based Ranking
// ============================================================================

/**
 * Get current user's ranking score
 * GET /api/ai/ranking/my-score
 */
export const getMyRanking = async (req, res) => {
  try {
    const freelancerId = req.user.user_id;

    // Get ranking scores
    const scores = await aiRankingService.calculateScore(freelancerId);
    
    // Get ranking position
    const rank = await aiRankingService.getFreelancerRank(freelancerId);

    res.status(200).json({
      success: true,
      data: {
        scores: scores.scores,
        rank: rank || { rank: null, percentile: null }
      }
    });
  } catch (error) {
    console.error('Error getting ranking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get ranking',
      error: error.message
    });
  }
};

/**
 * Get top-ranked freelancers
 * GET /api/ai/ranking/top-freelancers
 */
export const getTopFreelancers = async (req, res) => {
  try {
    const { category, limit = 50, minScore = 0, sortBy = 'overall_score' } = req.query;

    const freelancers = await aiRankingService.getRankedFreelancers({
      category: category || null,
      limit: parseInt(limit),
      minScore: parseFloat(minScore),
      sortBy
    });

    res.status(200).json({
      success: true,
      count: freelancers.length,
      data: freelancers
    });
  } catch (error) {
    console.error('Error getting top freelancers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get top freelancers',
      error: error.message
    });
  }
};

/**
 * Refresh current user's ranking score
 * POST /api/ai/ranking/refresh
 */
export const refreshMyScore = async (req, res) => {
  try {
    const freelancerId = req.user.user_id;

    const result = await aiRankingService.calculateScore(freelancerId);

    res.status(200).json({
      success: true,
      message: 'Ranking score refreshed',
      data: result
    });
  } catch (error) {
    console.error('Error refreshing score:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh score',
      error: error.message
    });
  }
};

// ============================================================================
// Feature 4: AI Verification
// ============================================================================

/**
 * Verify current user's profile
 * POST /api/ai/verification/verify-profile
 */
export const verifyMyProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const verification = await aiVerificationService.verifyProfile(userId);

    res.status(200).json({
      success: true,
      message: 'Profile verification completed',
      data: verification
    });
  } catch (error) {
    console.error('Error verifying profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify profile',
      error: error.message
    });
  }
};

/**
 * Verify a project (admin or project owner)
 * POST /api/ai/verification/verify-project
 */
export const verifyProject = async (req, res) => {
  try {
    const { projectId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required'
      });
    }

    const verification = await aiVerificationService.verifyProject(projectId);

    res.status(200).json({
      success: true,
      message: 'Project verification completed',
      data: verification
    });
  } catch (error) {
    console.error('Error verifying project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify project',
      error: error.message
    });
  }
};

/**
 * Get verification alerts (admin only)
 * GET /api/ai/verification/alerts
 */
export const getVerificationAlerts = async (req, res) => {
  try {
    const { type, status = 'pending', limit = 50, minConfidence = 0.7 } = req.query;

    const alerts = await aiVerificationService.getVerificationAlerts({
      type: type || null,
      status,
      limit: parseInt(limit),
      minConfidence: parseFloat(minConfidence)
    });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('Error getting verification alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get verification alerts',
      error: error.message
    });
  }
};

/**
 * Update verification alert status (admin only)
 * PATCH /api/ai/verification/alerts/:verificationId
 */
export const updateVerificationStatus = async (req, res) => {
  try {
    const { verificationId } = req.params;
    const { status } = req.body;
    const reviewedBy = req.user.user_id;

    if (!status || !['approved', 'rejected', 'flagged'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (approved, rejected, flagged)'
      });
    }

    const updated = await aiVerificationService.updateVerificationStatus(
      verificationId,
      status,
      reviewedBy
    );

    res.status(200).json({
      success: true,
      message: 'Verification status updated',
      data: updated
    });
  } catch (error) {
    console.error('Error updating verification status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update verification status',
      error: error.message
    });
  }
};
