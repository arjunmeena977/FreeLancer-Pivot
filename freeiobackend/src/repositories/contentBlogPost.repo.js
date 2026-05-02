import { pool } from "../config/db.js";

export class ContentBlogPostRepo {
  static async create(post) {
    const query = `
      INSERT INTO content_blog_posts (
        title, author, category, status, published_label, views, created_by,
        slug, excerpt, content, meta_title, meta_description, schema_json,
        cover_image, cover_image_alt_text
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *
    `;

    const values = [
      post.title,
      post.author,
      post.category,
      post.status,
      post.published_label,
      post.views,
      post.created_by,
      post.slug,
      post.excerpt,
      post.content,
      post.meta_title,
      post.meta_description,
      post.schema_json,
      post.cover_image,
      post.cover_image_alt_text,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(limit = 200, offset = 0) {
    const result = await pool.query(
      `SELECT * FROM content_blog_posts
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  }

  static async findPublished() {
    const result = await pool.query(
      `SELECT * FROM content_blog_posts WHERE status = 'Published' ORDER BY updated_at DESC`
    );
    return result.rows;
  }

  static async update(postId, updates) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(updates[key]);
        paramIndex++;
      }
    });

    if (fields.length === 0) return null;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(postId);

    const query = `UPDATE content_blog_posts SET ${fields.join(", ")}
      WHERE post_id = $${paramIndex}
      RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
