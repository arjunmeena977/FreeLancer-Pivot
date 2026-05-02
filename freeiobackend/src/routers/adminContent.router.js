import express from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireAdminRole } from "../middlewares/admin.middleware.js";
import { AdminContentController } from "../controllers/adminContent.controller.js";

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdminRole(["content_admin", "super_admin"]));

router.get("/blog-posts", AdminContentController.getBlogPosts);
router.post("/blog-posts", AdminContentController.createBlogPost);
router.put("/blog-posts/:postId", AdminContentController.updateBlogPost);

router.get("/faqs", AdminContentController.getFaqs);
router.post("/faqs", AdminContentController.createFaq);
router.delete("/faqs/:faqId", AdminContentController.deleteFaq);

router.get("/cms-pages", AdminContentController.getCmsPages);
router.put("/cms-pages/:pageId", AdminContentController.updateCmsPage);

router.get("/categories", AdminContentController.getCategories);
router.post("/categories", AdminContentController.createCategory);
router.delete("/categories/:categoryId", AdminContentController.deleteCategory);

export default router;
