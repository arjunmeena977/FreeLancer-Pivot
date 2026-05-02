import express from "express";
import { PublicController } from "../controllers/public.controller.js";

const router = express.Router();

// Public routes - no authentication required
router.get("/freelancer/:freelancer_id", PublicController.getFreelancerProfile);
router.get("/freelancer/slug/:slug", PublicController.getFreelancerProfileBySlug);
router.get("/projects/slug/:slug", PublicController.getProjectBySlug);
router.get("/blogs/slug/:slug", PublicController.getBlogBySlug);
router.get("/sitemap.xml", PublicController.getSitemapXml);
router.get("/robots.txt", PublicController.getRobotsTxt);

export default router;
