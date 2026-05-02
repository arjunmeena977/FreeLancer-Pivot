import { AdminContentService } from "../services/adminContent.service.js";

function getUserId(req) {
  return req.user?.id || req.user?.user_id || null;
}

export class AdminContentController {
  static async getBlogPosts(req, res) {
    try {
      const posts = await AdminContentService.getBlogPosts();
      return res.status(200).json({ posts });
    } catch (error) {
      console.error("[AdminContentController.getBlogPosts]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async createBlogPost(req, res) {
    try {
      const userId = getUserId(req);
      const post = await AdminContentService.createBlogPost(req.body, {
        userId,
        userType: req.user?.user_type,
      });
      return res.status(201).json({ post });
    } catch (error) {
      console.error("[AdminContentController.createBlogPost]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateBlogPost(req, res) {
    try {
      const { postId } = req.params;
      const post = await AdminContentService.updateBlogPost(postId, req.body || {});
      return res.status(200).json({ post });
    } catch (error) {
      console.error("[AdminContentController.updateBlogPost]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getFaqs(req, res) {
    try {
      const faqs = await AdminContentService.getFaqs();
      return res.status(200).json({ faqs });
    } catch (error) {
      console.error("[AdminContentController.getFaqs]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async createFaq(req, res) {
    try {
      const userId = getUserId(req);
      const faq = await AdminContentService.createFaq(req.body, { userId });
      return res.status(201).json({ faq });
    } catch (error) {
      console.error("[AdminContentController.createFaq]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async deleteFaq(req, res) {
    try {
      const { faqId } = req.params;
      await AdminContentService.deleteFaq(faqId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminContentController.deleteFaq]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getCmsPages(req, res) {
    try {
      const pages = await AdminContentService.getCmsPages();
      return res.status(200).json({ pages });
    } catch (error) {
      console.error("[AdminContentController.getCmsPages]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async updateCmsPage(req, res) {
    try {
      const { pageId } = req.params;
      const userId = getUserId(req);
      const page = await AdminContentService.updateCmsPage(pageId, req.body || {}, { userId });
      return res.status(200).json({ page });
    } catch (error) {
      console.error("[AdminContentController.updateCmsPage]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async getCategories(req, res) {
    try {
      const categories = await AdminContentService.getCategories();
      return res.status(200).json({ categories });
    } catch (error) {
      console.error("[AdminContentController.getCategories]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async createCategory(req, res) {
    try {
      const userId = getUserId(req);
      const category = await AdminContentService.createCategory(req.body, { userId });
      return res.status(201).json({ category });
    } catch (error) {
      console.error("[AdminContentController.createCategory]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }

  static async deleteCategory(req, res) {
    try {
      const { categoryId } = req.params;
      await AdminContentService.deleteCategory(categoryId);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("[AdminContentController.deleteCategory]", error);
      const status = error.statusCode || 500;
      return res.status(status).json({ error: error.message });
    }
  }
}
