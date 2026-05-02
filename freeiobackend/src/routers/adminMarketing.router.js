import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";
import { AdminMarketingController } from "../controllers/adminMarketing.controller.js";

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdminRole(["marketing_admin", "super_admin"]));

router.get("/campaigns", AdminMarketingController.getCampaigns);
router.post("/campaigns", AdminMarketingController.createCampaign);
router.put("/campaigns/:campaignId", AdminMarketingController.updateCampaign);
router.post("/campaigns/:campaignId/send", AdminMarketingController.executeCampaign);

router.get("/newsletters", AdminMarketingController.getNewsletters);
router.post("/newsletters", AdminMarketingController.createNewsletter);
router.put("/newsletters/:newsletterId", AdminMarketingController.updateNewsletter);

router.get("/banners", AdminMarketingController.getBanners);
router.post("/banners", AdminMarketingController.createBanner);
router.put("/banners/:bannerId", AdminMarketingController.updateBanner);

router.get("/seo/settings", AdminMarketingController.getSeoSettings);
router.put("/seo/settings", AdminMarketingController.updateSeoSettings);
router.get("/seo/content", AdminMarketingController.getSeoContent);
router.get("/seo/slug-preview/:entityType", AdminMarketingController.previewSeoSlug);
router.put("/seo/content/:entityType/:entityId", AdminMarketingController.updateSeoContent);

export default router;
