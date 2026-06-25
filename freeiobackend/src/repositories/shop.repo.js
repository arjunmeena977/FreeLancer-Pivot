import { pool } from "../config/db.js";

export class ShopRepo {
  static async create(product) {
    const query = `
      INSERT INTO products (
        seller_id, title, description, price, file_url, image_url, category
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      product.seller_id,
      product.title,
      product.description || null,
      product.price,
      product.file_url || null,
      product.image_url || null,
      product.category || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (filters.category) {
      fields.push(`category = $${paramIndex}`);
      values.push(filters.category);
      paramIndex++;
    }

    if (filters.seller_id) {
      fields.push(`seller_id = $${paramIndex}`);
      values.push(filters.seller_id);
      paramIndex++;
    }

    const whereClause = fields.length > 0 ? `WHERE ${fields.join(' AND ')}` : '';
    const query = `
      SELECT p.*, a.user_name as seller_name, a.first_name as seller_first_name, a.last_name as seller_last_name
      FROM products p
      JOIN accounts a ON p.seller_id = a.user_id
      ${whereClause}
      ORDER BY p.created_at DESC
    `;
    const result = await pool.query(query, values);
    return result.rows;
  }

  static async findById(product_id) {
    const query = `
      SELECT p.*, a.user_name as seller_name, a.first_name as seller_first_name, a.last_name as seller_last_name
      FROM products p
      JOIN accounts a ON p.seller_id = a.user_id
      WHERE p.product_id = $1
    `;
    const result = await pool.query(query, [product_id]);
    return result.rows[0] || null;
  }

  static async update(product_id, updates) {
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

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(product_id);

    const query = `UPDATE products SET ${fields.join(', ')} WHERE product_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(product_id) {
    const query = `DELETE FROM products WHERE product_id = $1 RETURNING *`;
    const result = await pool.query(query, [product_id]);
    return result.rows[0];
  }

  // --- Orders ---
  static async createOrder(order) {
    // Also increment sales count
    await pool.query(`UPDATE products SET sales_count = sales_count + 1 WHERE product_id = $1`, [order.product_id]);

    const query = `
      INSERT INTO product_orders (
        product_id, buyer_id, amount
      )
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const values = [
      order.product_id,
      order.buyer_id,
      order.amount
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findOrdersByBuyer(buyer_id) {
    const query = `
      SELECT o.*, p.title as product_title, p.file_url, p.image_url as product_image, a.user_name as seller_name
      FROM product_orders o
      JOIN products p ON o.product_id = p.product_id
      JOIN accounts a ON p.seller_id = a.user_id
      WHERE o.buyer_id = $1
      ORDER BY o.created_at DESC
    `;
    const result = await pool.query(query, [buyer_id]);
    return result.rows;
  }
}
