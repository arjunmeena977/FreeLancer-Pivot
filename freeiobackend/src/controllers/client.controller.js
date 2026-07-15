import { ClientService } from "../services/client.service.js";
import { ProjectRepo } from "../repositories/project.repo.js";
import { ClientAnalyticsRepo } from "../repositories/client-analytics.repo.js";
import { DisputeService } from "../services/freelancer.service.js";
import { ContestService } from "../services/contest.service.js";
import { AccountRepo } from "../repositories/account.repo.js";
import {
    buildMetaDescription,
    buildMetaTitle,
    buildWebPageSchema,
    generateUniqueSlug,
} from "../utils/seo.util.js";

export class ClientController {
    static #toPublicProfileImage(req, image) {
        if (!image) return "https://ui-avatars.com/api/?name=User&size=80&background=1d78d3&color=fff&bold=true";
        const img = String(image);
        if (img.startsWith("http://") || img.startsWith("https://")) return img;
        const normalized = img.startsWith("/") ? img : `/${img}`;
        return `${req.protocol}://${req.get("host")}${normalized}`;
    }

    static async createProfile(req, res) {
        try {
            const client_id = req.user.id; // From auth middleware
            const profile = await ClientService.createProfile(client_id, req.body);
            res.status(201).json({ success: true, data: profile });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    }

    static async getProfile(req, res) {
        try {
            const client_id = req.user.id;
            const profile = await ClientService.getProfile(client_id);
            if (!profile) {
                return res.status(404).json({ success: false, error: "Profile not found" });
            }
            res.status(200).json({ success: true, data: profile });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    static async updateProfile(req, res) {
        try {
            const client_id = req.user.id;
            const profile = await ClientService.updateProfile(client_id, req.body);
            res.status(200).json({ success: true, data: profile });
        } catch (error) {
            res.status(400).json({ success: false, error: error.message });
        }
    }

    // Browse all registered freelancers (for client dashboard)
    static async browseFreelancers(req, res) {
        try {
            if (req.user?.user_type && req.user.user_type !== "client") {
                return res.status(403).json({ success: false, error: "Access denied" });
            }

            const { search = "", category = "", limit = 50, offset = 0 } = req.query;

            const filters = {
                search: String(search || "").trim() || null,
                category: String(category || "").trim() || null
            };

            const rows = await ClientService.browseFreelancers(filters, parseInt(limit, 10), parseInt(offset, 10));

            const data = rows.map((r) => ({
                id: r.id,
                name: r.name,
                title: r.title,
                rating: Number(r.rating || 0),
                skills: Array.isArray(r.skills) ? r.skills : [],
                price: Number(r.price || 0),
                location: r.location || "",
                                image: ClientController.#toPublicProfileImage(req, r.image),
                                is_top_ten_percent: Boolean(r.is_top_ten_percent),
                                passed_assessments: Number(r.passed_assessments || 0),
                                best_assessment_score: Number(r.best_assessment_score || 0),
                                skill_certificates: Number(r.skill_certificates || 0),
                                trusted:
                                    Boolean(r.is_top_ten_percent) ||
                                    Number(r.passed_assessments || 0) > 0 ||
                                    Number(r.skill_certificates || 0) > 0,
            }));

            return res.status(200).json({ success: true, data });
        } catch (error) {
            console.error("[ClientController.browseFreelancers]:", error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    // Create a new project
    static async createProject(req, res) {
        try {
            const client_id = req.user.id; // From auth middleware
            const {
                title,
                description,
                category,
                subcategory,
                skills,
                budgetType,
                fixedBudget,
                minHourlyRate,
                maxHourlyRate,
                duration,
                deadline,
                expertiseLevel,
                featured,
                urgent,
                sealed,
                freelancerId,
                attachments
            } = req.body;

            // Validation
            if (!title || !description || !category || !skills || skills.length === 0) {
                return res.status(400).json({ 
                    success: false, 
                    error: "Title, description, category, and skills are required" 
                });
            }

            if (freelancerId) {
                const freelancer = await AccountRepo.findById(freelancerId);
                if (!freelancer) {
                    return res.status(404).json({ success: false, error: "Freelancer not found" });
                }
                if (freelancer.user_type !== 'freelancer') {
                    return res.status(400).json({ success: false, error: "Target user is not a freelancer" });
                }
            }

            if (!budgetType || (budgetType !== 'fixed' && budgetType !== 'hourly')) {
                return res.status(400).json({ 
                    success: false, 
                    error: "Budget type must be 'fixed' or 'hourly'" 
                });
            }

            if (budgetType === 'fixed' && (!fixedBudget || fixedBudget <= 0)) {
                return res.status(400).json({ 
                    success: false, 
                    error: "Fixed budget is required and must be greater than 0" 
                });
            }

            if (budgetType === 'hourly' && (!minHourlyRate || !maxHourlyRate || minHourlyRate <= 0 || maxHourlyRate <= 0)) {
                return res.status(400).json({ 
                    success: false, 
                    error: "Min and max hourly rates are required and must be greater than 0" 
                });
            }

            if (budgetType === 'hourly' && minHourlyRate > maxHourlyRate) {
                return res.status(400).json({ 
                    success: false, 
                    error: "Minimum hourly rate cannot be greater than maximum hourly rate" 
                });
            }

            if (!deadline) {
                return res.status(400).json({ 
                    success: false, 
                    error: "Deadline is required" 
                });
            }

            // Create project object
            const projectData = {
                client_id,
                freelancer_id: freelancerId || null,
                title,
                description,
                category,
                subcategory,
                skills_required: skills,
                budget_type: budgetType,
                fixed_budget: budgetType === 'fixed' ? parseFloat(fixedBudget) : null,
                budget_min: budgetType === 'hourly' ? parseFloat(minHourlyRate) : null,
                budget_max: budgetType === 'hourly' ? parseFloat(maxHourlyRate) : null,
                experience_level: expertiseLevel || 'intermediate',
                project_duration: duration,
                deadline: new Date(deadline),
                status: 'open',
                attachments: Array.isArray(attachments) ? attachments : [],
                slug: await generateUniqueSlug({ table: 'projects', value: title }),
                meta_title: buildMetaTitle(title),
                meta_description: buildMetaDescription(description),
                schema_json: buildWebPageSchema({
                    title,
                    description: buildMetaDescription(description),
                    url: `${process.env.FRONTEND_URL || ''}/project-single`,
                    type: 'Article'
                })
            };

            // Create project in database
            const project = await ProjectRepo.create(projectData);

            res.status(201).json({ 
                success: true, 
                message: "Project posted successfully",
                data: project 
            });
        } catch (error) {
            console.error("[ClientController.createProject]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    /**
     * Upload attachments for a project
     * POST /api/client/projects/upload-attachments
     */
    static async uploadProjectAttachments(req, res) {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ success: false, error: "No files uploaded" });
            }
            
            const uploadedFiles = req.files.map(file => {
                const normalizedPath = file.path.replace(/\\/g, '/');
                return `/${normalizedPath}`;
            });

            res.status(200).json({
                success: true,
                message: "Files uploaded successfully",
                data: uploadedFiles
            });
        } catch (error) {
            console.error("[ClientController.uploadProjectAttachments]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }


    // Get all projects posted by this client
    static async getMyProjects(req, res) {
        try {
            const client_id = req.user.id;
            const { status } = req.query;

            const projects = await ProjectRepo.findByClient(client_id, status);
            res.status(200).json({ success: true, data: projects });
        } catch (error) {
            console.error("[ClientController.getMyProjects]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // Get a specific project by ID
    static async getProjectById(req, res) {
        try {
            const client_id = req.user.id;
            const { id } = req.params;

            const project = await ProjectRepo.findById(id);
            
            if (!project) {
                return res.status(404).json({ success: false, error: "Project not found" });
            }

            // Ensure the project belongs to this client
            if (project.client_id !== client_id) {
                return res.status(403).json({ success: false, error: "Access denied" });
            }

            res.status(200).json({ success: true, data: project });
        } catch (error) {
            console.error("[ClientController.getProjectById]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // Update a project
    static async updateProject(req, res) {
        try {
            const client_id = req.user.id;
            const { id } = req.params;

            // Check if project exists and belongs to client
            const existingProject = await ProjectRepo.findById(id);
            if (!existingProject) {
                return res.status(404).json({ success: false, error: "Project not found" });
            }

            if (existingProject.client_id !== client_id) {
                return res.status(403).json({ success: false, error: "Access denied" });
            }

            const updates = { ...req.body };
            if (updates.title) {
                updates.slug = await generateUniqueSlug({
                    table: 'projects',
                    value: updates.title,
                    excludeIdField: 'project_id',
                    excludeIdValue: id,
                });
                updates.meta_title = buildMetaTitle(updates.title);
            }
            if (updates.description) {
                updates.meta_description = buildMetaDescription(updates.description);
            }

            const updatedProject = await ProjectRepo.update(id, updates);
            res.status(200).json({ success: true, data: updatedProject });
        } catch (error) {
            console.error("[ClientController.updateProject]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // Get all bids on client's projects
    static async getReceivedBids(req, res) {
        try {
            const client_id = req.user.id;
            const { status, project_id } = req.query;

            console.log('[ClientController.getReceivedBids] Client ID:', client_id);
            console.log('[ClientController.getReceivedBids] Status filter:', status);
            console.log('[ClientController.getReceivedBids] Project ID filter:', project_id);
            console.log('[ClientController.getReceivedBids] User object:', JSON.stringify(req.user));

            const { BidRepo } = await import("../repositories/bid.repo.js");
            const { rankBids } = await import("../services/bidRanking.service.js");

            let bids;
            if (project_id) {
                // Verify project belongs to client
                const project = await ProjectRepo.findById(project_id);
                if (!project) {
                    return res.status(404).json({ success: false, error: "Project not found" });
                }
                if (project.client_id !== client_id) {
                    return res.status(403).json({ success: false, error: "Access denied" });
                }
                bids = await BidRepo.findByProject(project_id);
                if (bids.length > 0) {
                    const ctx = {
                        budget_min: bids[0].budget_min,
                        budget_max: bids[0].budget_max,
                        fixed_budget: bids[0].fixed_budget,
                        budget_type: bids[0].budget_type,
                        skills_required: bids[0].skills_required || [],
                    };
                    rankBids(bids, ctx);
                }
            } else {
                // Get all bids for all client's projects — rank within each project group
                bids = await BidRepo.findByClientProjects(client_id, status);
                const groups = {};
                for (const bid of bids) {
                    (groups[bid.project_id] ||= []).push(bid);
                }
                for (const [, group] of Object.entries(groups)) {
                    const ctx = {
                        budget_min: group[0].budget_min,
                        budget_max: group[0].budget_max,
                        fixed_budget: group[0].fixed_budget,
                        budget_type: group[0].budget_type,
                        skills_required: group[0].skills_required || [],
                    };
                    rankBids(group, ctx);
                }
                // Flatten back — each project group is sorted by rank internally
                bids = Object.values(groups).flat();
            }

            console.log('[ClientController.getReceivedBids] Found', bids.length, 'bids');
            res.status(200).json({ success: true, data: bids });
        } catch (error) {
            console.error("[ClientController.getReceivedBids]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // Update bid status (accept, reject, shortlist)
    static async updateBidStatus(req, res) {
        try {
            const client_id = req.user.id;
            const { bid_id } = req.params;
            const { status } = req.body;

            // Validate status
            const validStatuses = ['pending', 'shortlisted', 'accepted', 'rejected'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({ 
                    success: false, 
                    error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
                });
            }

            // Get bid and verify it belongs to client's project
            const { BidRepo } = await import("../repositories/bid.repo.js");
            const bid = await BidRepo.findById(bid_id);
            if (!bid) {
                return res.status(404).json({ success: false, error: "Bid not found" });
            }

            // Verify the project belongs to this client
            const project = await ProjectRepo.findById(bid.project_id);
            if (!project) {
                return res.status(404).json({ success: false, error: "Project not found" });
            }
            if (project.client_id !== client_id) {
                return res.status(403).json({ success: false, error: "Access denied" });
            }

            // Update bid status
            const updatedBid = await BidRepo.update(bid_id, { status });

            // If bid is accepted, update the project
            if (status === 'accepted') {
                // Assign freelancer to project and change status to in_progress
                await ProjectRepo.update(bid.project_id, {
                    freelancer_id: bid.freelancer_id,
                    status: 'in_progress',
                    hired_at: new Date()
                });

                // Reject all other bids for this project
                const allBids = await BidRepo.findByProject(bid.project_id);
                for (const otherBid of allBids) {
                    if (otherBid.bid_id !== bid_id && otherBid.status === 'pending') {
                        await BidRepo.update(otherBid.bid_id, { status: 'rejected' });
                    }
                }
            }

            // Create notification for freelancer
            const { NotificationService } = await import("../services/notification.service.js");
            if (status === 'accepted') {
                await NotificationService.createBidAcceptanceNotification(
                    bid.freelancer_id,
                    project.title,
                    bid_id
                );
            } else if (status === 'rejected') {
                await NotificationService.createBidRejectionNotification(
                    bid.freelancer_id,
                    project.title,
                    bid_id
                );
            }

            res.status(200).json({ 
                success: true, 
                message: `Bid ${status} successfully`,
                data: updatedBid 
            });
        } catch (error) {
            console.error("[ClientController.updateBidStatus]:", error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    static async getDisputes(req, res) {
        try {
            const user_id = req.user.id;
            const disputes = await DisputeService.getDisputes(user_id);
            return res.status(200).json(disputes);
        } catch (error) {
            console.error("[ClientController.getDisputes]:", error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    static async getDisputeById(req, res) {
        try {
            const user_id = req.user.id;
            const { id } = req.params;
            const dispute = await DisputeService.getDisputeById(id, user_id);

            if (!dispute) {
                return res.status(404).json({ success: false, error: "Dispute not found" });
            }

            return res.status(200).json(dispute);
        } catch (error) {
            console.error("[ClientController.getDisputeById]:", error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    static async createDispute(req, res) {
        try {
            const user_id = req.user.id;
            const dispute = await DisputeService.createDispute(req.body, user_id);
            return res.status(201).json(dispute);
        } catch (error) {
            console.error("[ClientController.createDispute]:", error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    static async addDisputeEvidence(req, res) {
        try {
            const user_id = req.user.id;
            const { id } = req.params;
            const { evidence_file } = req.body;
            const dispute = await DisputeService.addEvidence(id, evidence_file, user_id);
            return res.status(200).json(dispute);
        } catch (error) {
            console.error("[ClientController.addDisputeEvidence]:", error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    static async addDisputeEvidenceFiles(req, res) {
        try {
            const user_id = req.user.id;
            const { id } = req.params;
            const files = req.files || [];

            if (!files.length) {
                return res.status(400).json({ success: false, error: "No evidence files uploaded" });
            }

            const uploaded = await DisputeService.addEvidenceFiles(id, files, user_id);
            return res.status(201).json({ files: uploaded });
        } catch (error) {
            console.error("[ClientController.addDisputeEvidenceFiles]:", error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    // ============================
    // CONTESTS
    // ============================
    static async createContest(req, res) {
        try {
            const client_id = req.user.id;
            const contest = await ContestService.createContest(client_id, req.body || {});
            return res.status(201).json({ success: true, data: contest });
        } catch (error) {
            const status = error.statusCode || 500;
            return res.status(status).json({ success: false, error: error.message });
        }
    }

    static async getContests(req, res) {
        try {
            const client_id = req.user.id;
            const contests = await ContestService.getClientContests(client_id);
            return res.status(200).json({ success: true, data: contests });
        } catch (error) {
            const status = error.statusCode || 500;
            return res.status(status).json({ success: false, error: error.message });
        }
    }

    static async getContestById(req, res) {
        try {
            const { id } = req.params;
            const contest = await ContestService.getContestById(id, req.user.id);
            return res.status(200).json({ success: true, data: contest });
        } catch (error) {
            const status = error.statusCode || 500;
            return res.status(status).json({ success: false, error: error.message });
        }
    }

    static async updateContest(req, res) {
        try {
            const { id } = req.params;
            const updated = await ContestService.updateContest(req.user.id, id, req.body || {});
            return res.status(200).json({ success: true, data: updated });
        } catch (error) {
            const status = error.statusCode || 500;
            return res.status(status).json({ success: false, error: error.message });
        }
    }

    static async getContestEntries(req, res) {
        try {
            const { id } = req.params;
            const contest = await ContestService.getContestById(id, req.user.id);
            return res.status(200).json({ success: true, data: contest.entries || [] });
        } catch (error) {
            const status = error.statusCode || 500;
            return res.status(status).json({ success: false, error: error.message });
        }
    }

    static async awardContestEntry(req, res) {
        try {
            const { id, entryId } = req.params;
            const result = await ContestService.awardEntry(req.user.id, id, entryId);
            return res.status(200).json({ success: true, data: result });
        } catch (error) {
            const status = error.statusCode || 500;
            return res.status(status).json({ success: false, error: error.message });
        }
    }
}

// ============================
// CLIENT ANALYTICS CONTROLLER
// ============================
export class ClientAnalyticsController {
    static async getProjectOverview(req, res) {
        try {
            const client_id = req.user.id;
            const overview = await ClientAnalyticsRepo.getProjectOverview(client_id);
            return res.status(200).json(overview);
        } catch (error) {
            console.error("[ClientAnalyticsController.getProjectOverview]:", error);
            return res.status(500).json({ error: error.message });
        }
    }

    static async getSpendingOverview(req, res) {
        try {
            const client_id = req.user.id;
            const spending = await ClientAnalyticsRepo.getSpendingOverview(client_id);
            return res.status(200).json(spending);
        } catch (error) {
            console.error("[ClientAnalyticsController.getSpendingOverview]:", error);
            return res.status(500).json({ error: error.message });
        }
    }

    static async getSpendingTrend(req, res) {
        try {
            const client_id = req.user.id;
            const { months = 12 } = req.query;
            const trend = await ClientAnalyticsRepo.getSpendingTrend(client_id, parseInt(months));
            return res.status(200).json(trend);
        } catch (error) {
            console.error("[ClientAnalyticsController.getSpendingTrend]:", error);
            return res.status(500).json({ error: error.message });
        }
    }

    static async getSpendingByCategory(req, res) {
        try {
            const client_id = req.user.id;
            const categories = await ClientAnalyticsRepo.getSpendingByCategory(client_id);
            return res.status(200).json(categories);
        } catch (error) {
            console.error("[ClientAnalyticsController.getSpendingByCategory]:", error);
            return res.status(500).json({ error: error.message });
        }
    }

    static async getMilestoneOverview(req, res) {
        try {
            const client_id = req.user.id;
            const milestones = await ClientAnalyticsRepo.getMilestoneOverview(client_id);
            return res.status(200).json(milestones);
        } catch (error) {
            console.error("[ClientAnalyticsController.getMilestoneOverview]:", error);
            return res.status(500).json({ error: error.message });
        }
    }

    static async getMilestonesByProject(req, res) {
        try {
            const client_id = req.user.id;
            const milestones = await ClientAnalyticsRepo.getMilestonesByProject(client_id);
            return res.status(200).json(milestones);
        } catch (error) {
            console.error("[ClientAnalyticsController.getMilestonesByProject]:", error);
            return res.status(500).json({ error: error.message });
        }
    }

    static async getFreelancerPerformance(req, res) {
        try {
            const client_id = req.user.id;
            const performance = await ClientAnalyticsRepo.getFreelancerPerformance(client_id);
            return res.status(200).json(performance);
        } catch (error) {
            console.error("[ClientAnalyticsController.getFreelancerPerformance]:", error);
            return res.status(500).json({ error: error.message });
        }
    }
}
