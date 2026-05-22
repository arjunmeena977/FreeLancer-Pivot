import { ClientProfileRepo } from "../repositories/client-profile.repo.js";
import { FreelancerBrowseRepo } from "../repositories/freelancerBrowse.repo.js";

export class ClientService {
    static async createProfile(client_id, profileData) {
        // Check if profile already exists
        const existing = await ClientProfileRepo.findByClientId(client_id);
        if (existing) {
            // Profile already pre-created during registration, just update it
            return ClientProfileRepo.update(client_id, profileData);
        }

        // Create new profile
        return ClientProfileRepo.create({
            ...profileData,
            client_id,
        });
    }

    static async getProfile(client_id) {
        return ClientProfileRepo.findByClientId(client_id);
    }

    static async updateProfile(client_id, updateData) {
        const existing = await ClientProfileRepo.findByClientId(client_id);
        if (!existing) {
            throw new Error("Profile not found");
        }
        return ClientProfileRepo.update(client_id, updateData);
    }

    static async browseFreelancers(filters, limit, offset) {
        return FreelancerBrowseRepo.browseFreelancers(filters, limit, offset);
    }
}
