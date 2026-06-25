import { ShopRepo } from "../repositories/shop.repo.js";

export class ShopController {
  static async createProduct(req, res) {
    try {
      const seller_id = req.user.user_id;
      const productData = { ...req.body, seller_id };

      if (!productData.title || !productData.price) {
        return res.status(400).json({ error: "Title and price are required" });
      }

      const created = await ShopRepo.create(productData);
      return res.status(201).json({ success: true, data: created });
    } catch (error) {
      console.error("[ShopController.createProduct]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getAllProducts(req, res) {
    try {
      const { category, seller_id } = req.query;
      const products = await ShopRepo.findAll({ category, seller_id });
      return res.status(200).json({ success: true, data: products });
    } catch (error) {
      console.error("[ShopController.getAllProducts]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getProductById(req, res) {
    try {
      const product = await ShopRepo.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      return res.status(200).json({ success: true, data: product });
    } catch (error) {
      console.error("[ShopController.getProductById]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateProduct(req, res) {
    try {
      const product_id = req.params.id;
      const existing = await ShopRepo.findById(product_id);
      if (!existing) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (existing.seller_id !== req.user.user_id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const updated = await ShopRepo.update(product_id, req.body);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("[ShopController.updateProduct]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteProduct(req, res) {
    try {
      const product_id = req.params.id;
      const existing = await ShopRepo.findById(product_id);
      if (!existing) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (existing.seller_id !== req.user.user_id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await ShopRepo.delete(product_id);
      return res.status(200).json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
      console.error("[ShopController.deleteProduct]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async checkoutProduct(req, res) {
    try {
      const buyer_id = req.user.user_id;
      const { product_id } = req.body;

      if (!product_id) {
        return res.status(400).json({ error: "Product ID is required" });
      }

      const product = await ShopRepo.findById(product_id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      const orderData = {
        product_id,
        buyer_id,
        amount: product.price
      };

      const order = await ShopRepo.createOrder(orderData);
      return res.status(201).json({ success: true, data: order });
    } catch (error) {
      console.error("[ShopController.checkoutProduct]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBuyerProductOrders(req, res) {
    try {
      const buyer_id = req.user.user_id;
      const orders = await ShopRepo.findOrdersByBuyer(buyer_id);
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("[ShopController.getBuyerProductOrders]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
