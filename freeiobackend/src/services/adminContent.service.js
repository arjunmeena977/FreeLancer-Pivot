import { pool } from "../config/db.js";
import { ContentBlogPostRepo } from "../repositories/contentBlogPost.repo.js";

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  return num;
}

function toBlogPostDTO(row) {
  if (!row) return null;
  return {
    id: row.post_id,
    title: row.title,
    author: row.author,
    category: row.category,
    status: row.status,
    published: row.published_label || "N/A",
    views: row.views !== null ? Number(row.views) : null,
  };
}

function toFaqDTO(row) {
  if (!row) return null;
  return {
    id: row.faq_id,
    question: row.question,
    answer: row.answer,
    createdAt: row.created_at,
  };
}

function toCmsPageDTO(row) {
  if (!row) return null;
  return {
    id: row.page_id,
    name: row.name,
    slug: row.slug,
    status: row.status,
    content: row.content || "",
    updated: row.updated_at,
  };
}

function toCategoryDTO(row) {
  if (!row) return null;
  return {
    id: row.category_id,
    name: row.name,
    description: row.description || "",
    status: row.status,
  };
}

export class AdminContentService {
  static async getBlogPosts() {
    const rows = await ContentBlogPostRepo.findAll();
    return rows.map(toBlogPostDTO);
  }

  static async createBlogPost(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const title = String(input?.title || "").trim();
    const author = String(input?.author || "").trim();
    const category = String(input?.category || "").trim();
    const status = input?.status || "Draft";
    const publishedLabel = input?.published ? String(input.published).trim() : null;
    const views = toNumber(input?.views);

    if (!title) throw httpError(400, "Title is required");
    if (!author) throw httpError(400, "Author is required");
    if (!category) throw httpError(400, "Category is required");
    if (views !== null && views < 0) throw httpError(400, "Views must be 0 or greater");

    const normalizedPublished = publishedLabel || (status === "Published" ? "Today" : "N/A");

    const row = await ContentBlogPostRepo.create({
      title,
      author,
      category,
      status,
      published_label: normalizedPublished,
      views,
      created_by: userId,
    });

    return toBlogPostDTO(row);
  }

  static async updateBlogPost(postId, input) {
    if (!postId) throw httpError(400, "postId is required");

    const updates = {};
    if (input?.title !== undefined) updates.title = String(input.title).trim();
    if (input?.author !== undefined) updates.author = String(input.author).trim();
    if (input?.category !== undefined) updates.category = String(input.category).trim();
    if (input?.status !== undefined) updates.status = input.status;
    if (input?.published !== undefined) {
      updates.published_label = input.published ? String(input.published).trim() : null;
    }
    if (input?.views !== undefined) updates.views = toNumber(input.views);

    const row = await ContentBlogPostRepo.update(postId, updates);
    if (!row) throw httpError(404, "Blog post not found or no updates");
    return toBlogPostDTO(row);
  }

  static async getFaqs() {
    const result = await pool.query(
      `SELECT * FROM content_faqs ORDER BY created_at DESC`
    );
    return result.rows.map(toFaqDTO);
  }

  static async createFaq(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const question = String(input?.question || "").trim();
    const answer = String(input?.answer || "").trim();
    if (!question) throw httpError(400, "Question is required");
    if (!answer) throw httpError(400, "Answer is required");

    const result = await pool.query(
      `INSERT INTO content_faqs (question, answer, created_by)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [question, answer, userId]
    );

    return toFaqDTO(result.rows[0]);
  }

  static async deleteFaq(faqId) {
    if (!faqId) throw httpError(400, "faqId is required");

    const result = await pool.query(
      `DELETE FROM content_faqs WHERE faq_id = $1 RETURNING faq_id`,
      [faqId]
    );

    if (result.rows.length === 0) throw httpError(404, "FAQ not found");
    return true;
  }

  static async getCmsPages() {
    const result = await pool.query(
      `SELECT * FROM content_cms_pages ORDER BY created_at ASC`
    );
    return result.rows.map(toCmsPageDTO);
  }

  static async updateCmsPage(pageId, input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");
    if (!pageId) throw httpError(400, "pageId is required");

    const updates = {};
    if (input?.name !== undefined) updates.name = String(input.name).trim();
    if (input?.slug !== undefined) updates.slug = String(input.slug).trim();
    if (input?.status !== undefined) updates.status = String(input.status).trim();
    if (input?.content !== undefined) updates.content = String(input.content);

    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
        paramIndex += 1;
      }
    });

    if (fields.length === 0) throw httpError(400, "No valid updates provided");

    fields.push(`updated_by = $${paramIndex}`);
    values.push(userId);
    paramIndex += 1;

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(pageId);

    const result = await pool.query(
      `UPDATE content_cms_pages
       SET ${fields.join(", ")}
       WHERE page_id = $${paramIndex}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) throw httpError(404, "CMS page not found");
    return toCmsPageDTO(result.rows[0]);
  }

  static async getCategories() {
    const result = await pool.query(
      `SELECT * FROM content_categories ORDER BY created_at DESC`
    );
    return result.rows.map(toCategoryDTO);
  }

  static async createCategory(input, actor) {
    const userId = actor?.userId;
    if (!userId) throw httpError(401, "Unauthorized");

    const name = String(input?.name || "").trim();
    const description = input?.description ? String(input.description).trim() : null;
    const status = input?.status ? String(input.status).trim() : "active";

    if (!name) throw httpError(400, "Category name is required");

    const result = await pool.query(
      `INSERT INTO content_categories (name, description, status, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, description, status, userId]
    );

    return toCategoryDTO(result.rows[0]);
  }

  static async deleteCategory(categoryId) {
    if (!categoryId) throw httpError(400, "categoryId is required");

    const result = await pool.query(
      `DELETE FROM content_categories WHERE category_id = $1 RETURNING category_id`,
      [categoryId]
    );

    if (result.rows.length === 0) throw httpError(404, "Category not found");
    return true;
  }
}
