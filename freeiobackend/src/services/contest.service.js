import { ContestRepo } from "../repositories/contest.repo.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export class ContestService {
  static async createContest(clientId, payload = {}) {
    if (!clientId) throw httpError(401, "Unauthorized");

    const title = String(payload.title || "").trim();
    const brief = String(payload.brief || "").trim();
    const prizeAmount = Number(payload.prize_amount || payload.prizeAmount || 0);
    const deadline = payload.deadline ? new Date(payload.deadline) : null;

    if (!title) throw httpError(400, "title is required");
    if (!brief) throw httpError(400, "brief is required");
    if (!Number.isFinite(prizeAmount) || prizeAmount <= 0) {
      throw httpError(400, "prize_amount must be greater than 0");
    }
    if (!deadline || Number.isNaN(deadline.getTime())) {
      throw httpError(400, "deadline is required");
    }

    return ContestRepo.create({
      client_id: clientId,
      title,
      brief,
      category: payload.category || null,
      prize_amount: prizeAmount,
      guaranteed: !!payload.guaranteed,
      visibility: payload.visibility || "public",
      deadline,
      status: payload.status || "open",
    });
  }

  static async getClientContests(clientId) {
    if (!clientId) throw httpError(401, "Unauthorized");
    return ContestRepo.findByClient(clientId);
  }

  static async getContestById(contestId, userId = null) {
    const contest = await ContestRepo.findById(contestId);
    if (!contest) throw httpError(404, "Contest not found");

    const entries = await ContestRepo.findEntriesByContest(contestId);

    // Hide private contests from non-owner freelancers
    if (
      contest.visibility === "private" &&
      userId &&
      contest.client_id !== userId &&
      !entries.some((e) => e.freelancer_id === userId)
    ) {
      throw httpError(403, "Access denied");
    }

    return {
      ...contest,
      entries,
    };
  }

  static async updateContest(clientId, contestId, updates = {}) {
    const contest = await ContestRepo.findById(contestId);
    if (!contest) throw httpError(404, "Contest not found");
    if (contest.client_id !== clientId) throw httpError(403, "Access denied");

    if (updates.prize_amount !== undefined) {
      const nextPrize = Number(updates.prize_amount);
      if (!Number.isFinite(nextPrize) || nextPrize <= 0) {
        throw httpError(400, "prize_amount must be greater than 0");
      }
    }

    if (updates.deadline !== undefined) {
      const d = new Date(updates.deadline);
      if (Number.isNaN(d.getTime())) throw httpError(400, "Invalid deadline");
      updates.deadline = d;
    }

    return ContestRepo.update(contestId, updates);
  }

  static async browseContests(filters = {}) {
    return ContestRepo.findOpen(filters);
  }

  static async submitEntry(freelancerId, contestId, payload = {}) {
    if (!freelancerId) throw httpError(401, "Unauthorized");

    const contest = await ContestRepo.findById(contestId);
    if (!contest) throw httpError(404, "Contest not found");
    if (!['open', 'in_review'].includes(contest.status)) {
      throw httpError(409, "Contest is not accepting entries");
    }
    if (new Date(contest.deadline).getTime() < Date.now()) {
      throw httpError(409, "Contest deadline has passed");
    }

    const entryTitle = String(payload.entry_title || payload.entryTitle || "").trim();
    if (!entryTitle) throw httpError(400, "entry_title is required");

    return ContestRepo.createEntry({
      contest_id: contestId,
      freelancer_id: freelancerId,
      entry_title: entryTitle,
      description: payload.description || null,
      design_url: payload.design_url || null,
      attachment_url: payload.attachment_url || null,
      status: "submitted",
    });
  }

  static async getMyEntries(freelancerId) {
    if (!freelancerId) throw httpError(401, "Unauthorized");
    return ContestRepo.findEntriesByFreelancer(freelancerId);
  }

  static async awardEntry(clientId, contestId, entryId) {
    const contest = await ContestRepo.findById(contestId);
    if (!contest) throw httpError(404, "Contest not found");
    if (contest.client_id !== clientId) throw httpError(403, "Access denied");

    const entry = await ContestRepo.findEntryById(entryId);
    if (!entry || entry.contest_id !== contestId) {
      throw httpError(404, "Entry not found for this contest");
    }

    await ContestRepo.update(contestId, {
      status: "awarded",
      winning_entry_id: entryId,
    });

    await ContestRepo.updateEntry(entryId, { status: "winner" });

    return {
      contestId,
      entryId,
      status: "awarded",
      winnerFreelancerId: entry.freelancer_id,
      prizeAmount: Number(contest.prize_amount),
    };
  }
}
