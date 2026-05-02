import { AdminMarketingService } from "../services/adminMarketing.service.js";

function getUserId(req) {
  return req.user?.id || req.user?.user_id || null;
}

export class AdminMarketingController {
  static async getCampaigns(req, res) {
    try {
      const campaigns = await AdminMarketingService.getCampaigns();
      return res.status(200).json({ campaigns });
    } catch (error) {
      console.error("[AdminMarketingController.getCampaigns]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async createCampaign(req, res) {
    try {
      const userId = getUserId(req);
      const campaign = await AdminMarketingService.createCampaign(req.body, {
        userId,
        userType: req.user?.user_type,
      });
      return res.status(201).json({ campaign });
    } catch (error) {
      console.error("[AdminMarketingController.createCampaign]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateCampaign(req, res) {
    try {
      const { campaignId } = req.params;
      const campaign = await AdminMarketingService.updateCampaign(campaignId, req.body || {});
      return res.status(200).json({ campaign });
    } catch (error) {
      console.error("[AdminMarketingController.updateCampaign]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async executeCampaign(req, res) {
    try {
      const { campaignId } = req.params;
      const result = await AdminMarketingService.executeCampaign(campaignId, req.body || {});
      return res.status(200).json(result);
    } catch (error) {
      console.error("[AdminMarketingController.executeCampaign]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getNewsletters(req, res) {
    try {
      const newsletters = await AdminMarketingService.getNewsletters();
      return res.status(200).json({ newsletters });
    } catch (error) {
      console.error("[AdminMarketingController.getNewsletters]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async createNewsletter(req, res) {
    try {
      const userId = getUserId(req);
      const newsletter = await AdminMarketingService.createNewsletter(req.body, {
        userId,
        userType: req.user?.user_type,
      });
      return res.status(201).json({ newsletter });
    } catch (error) {
      console.error("[AdminMarketingController.createNewsletter]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateNewsletter(req, res) {
    try {
      const { newsletterId } = req.params;
      const newsletter = await AdminMarketingService.updateNewsletter(newsletterId, req.body || {});
      return res.status(200).json({ newsletter });
    } catch (error) {
      console.error("[AdminMarketingController.updateNewsletter]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getBanners(req, res) {
    try {
      const banners = await AdminMarketingService.getBanners();
      return res.status(200).json({ banners });
    } catch (error) {
      console.error("[AdminMarketingController.getBanners]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async createBanner(req, res) {
    try {
      const userId = getUserId(req);
      const banner = await AdminMarketingService.createBanner(req.body, {
        userId,
        userType: req.user?.user_type,
      });
      return res.status(201).json({ banner });
    } catch (error) {
      console.error("[AdminMarketingController.createBanner]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateBanner(req, res) {
    try {
      const { bannerId } = req.params;
      const banner = await AdminMarketingService.updateBanner(bannerId, req.body || {});
      return res.status(200).json({ banner });
    } catch (error) {
      console.error("[AdminMarketingController.updateBanner]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getSeoSettings(req, res) {
    try {
      const settings = await AdminMarketingService.getSeoSettings();
      return res.status(200).json({ settings });
    } catch (error) {
      console.error("[AdminMarketingController.getSeoSettings]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateSeoSettings(req, res) {
    try {
      const userId = getUserId(req);
      const settings = await AdminMarketingService.updateSeoSettings(req.body || {}, {
        userId,
        userType: req.user?.user_type,
      });
      return res.status(200).json({ settings });
    } catch (error) {
      console.error("[AdminMarketingController.updateSeoSettings]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getSeoContent(req, res) {
    try {
      const payload = await AdminMarketingService.getSeoContent();
      return res.status(200).json(payload);
    } catch (error) {
      console.error("[AdminMarketingController.getSeoContent]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateSeoContent(req, res) {
    try {
      const { entityType, entityId } = req.params;
      const item = await AdminMarketingService.updateSeoContent(entityType, entityId, req.body || {});
      return res.status(200).json({ item });
    } catch (error) {
      console.error("[AdminMarketingController.updateSeoContent]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async previewSeoSlug(req, res) {
    try {
      const { entityType } = req.params;
      const preview = await AdminMarketingService.generateSeoSlugPreview(entityType, req.query.value || req.body?.value);
      return res.status(200).json(preview);
    } catch (error) {
      console.error("[AdminMarketingController.previewSeoSlug]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
