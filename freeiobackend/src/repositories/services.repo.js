import { pool } from "../config/db.js";

export class ServicesRepo {
  static async create(service) {
    const query = `
      INSERT INTO services (
        seller_id, title, description, price, delivery_time, category, skills, image_url, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [
      service.seller_id,
      service.title,
      service.description,
      service.price,
      service.delivery_time,
      service.category,
      service.skills || [],
      service.image_url || null,
      service.status || 'active'
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    // Filter active Gigs by default
    fields.push(`status = $${paramIndex}`);
    values.push(filters.status || 'active');
    paramIndex++;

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
      SELECT s.*, a.user_name as seller_name, a.first_name as seller_first_name, a.last_name as seller_last_name
      FROM services s
      JOIN accounts a ON s.seller_id = a.user_id
      ${whereClause}
      ORDER BY s.created_at DESC
    `;
    const result = await pool.query(query, values);
    return result.rows;
  }

  static async findById(service_id) {
    const query = `
      SELECT s.*, a.user_name as seller_name, a.first_name as seller_first_name, a.last_name as seller_last_name
      FROM services s
      JOIN accounts a ON s.seller_id = a.user_id
      WHERE s.service_id = $1
    `;
    const result = await pool.query(query, [service_id]);
    return result.rows[0] || null;
  }

  static async update(service_id, updates) {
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
    values.push(service_id);

    const query = `UPDATE services SET ${fields.join(', ')} WHERE service_id = $${paramIndex} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(service_id) {
    // Soft delete by updating status to deleted
    const query = `UPDATE services SET status = 'deleted', updated_at = CURRENT_TIMESTAMP WHERE service_id = $1 RETURNING *`;
    const result = await pool.query(query, [service_id]);
    return result.rows[0];
  }

  // --- Orders ---
  static async createOrder(order) {
    const query = `
      INSERT INTO service_orders (
        service_id, buyer_id, amount, status
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [
      order.service_id,
      order.buyer_id,
      order.amount,
      order.status || 'pending'
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findOrdersByBuyer(buyer_id) {
    const query = `
      SELECT o.*, s.title as service_title, s.image_url as service_image, a.user_name as seller_name
      FROM service_orders o
      JOIN services s ON o.service_id = s.service_id
      JOIN accounts a ON s.seller_id = a.user_id
      WHERE o.buyer_id = $1
      ORDER BY o.created_at DESC
    `;
    const result = await pool.query(query, [buyer_id]);
    return result.rows;
  }

  static async findOrdersBySeller(seller_id) {
    const query = `
      SELECT o.*, s.title as service_title, s.image_url as service_image, a.user_name as buyer_name
      FROM service_orders o
      JOIN services s ON o.service_id = s.service_id
      JOIN accounts a ON o.buyer_id = a.user_id
      WHERE s.seller_id = $1
      ORDER BY o.created_at DESC
    `;
    const result = await pool.query(query, [seller_id]);
    return result.rows;
  }

  static async updateOrderStatus(order_id, status) {
    const query = `
      UPDATE service_orders
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE order_id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, order_id]);
    return result.rows[0];
  }
}
