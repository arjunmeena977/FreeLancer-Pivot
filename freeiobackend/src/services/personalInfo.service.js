import { PersonalInfoRepo } from "../repositories/personalInfo.repo.js";

export class PersonalInfoService {
  static async create(payload) {
    return await PersonalInfoRepo.create(payload);
  }

  static async update(user_id, payload) {
    return await PersonalInfoRepo.update(user_id, payload);
  }

  static async get(user_id) {
    return await PersonalInfoRepo.get(user_id);
  }
}
