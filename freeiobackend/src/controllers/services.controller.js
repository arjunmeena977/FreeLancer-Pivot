import { ServicesRepo } from "../repositories/services.repo.js";

export class ServicesController {
  static async createService(req, res) {
    try {
      const seller_id = req.user.user_id; // from token middleware
      const serviceData = { ...req.body, seller_id };

      if (!serviceData.title || !serviceData.price || !serviceData.category) {
        return res.status(400).json({ error: "Title, price and category are required" });
      }

      const created = await ServicesRepo.create(serviceData);
      return res.status(201).json({ success: true, data: created });
    } catch (error) {
      console.error("[ServicesController.createService]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getAllServices(req, res) {
    try {
      const { category, seller_id, status } = req.query;
      const services = await ServicesRepo.findAll({ category, seller_id, status });
      return res.status(200).json({ success: true, data: services });
    } catch (error) {
      console.error("[ServicesController.getAllServices]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getServiceById(req, res) {
    try {
      const service = await ServicesRepo.findById(req.params.id);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }
      return res.status(200).json({ success: true, data: service });
    } catch (error) {
      console.error("[ServicesController.getServiceById]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateService(req, res) {
    try {
      const service_id = req.params.id;
      const existing = await ServicesRepo.findById(service_id);
      if (!existing) {
        return res.status(404).json({ error: "Service not found" });
      }

      // Check ownership
      if (existing.seller_id !== req.user.user_id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      const updated = await ServicesRepo.update(service_id, req.body);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("[ServicesController.updateService]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async deleteService(req, res) {
    try {
      const service_id = req.params.id;
      const existing = await ServicesRepo.findById(service_id);
      if (!existing) {
        return res.status(404).json({ error: "Service not found" });
      }

      if (existing.seller_id !== req.user.user_id) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await ServicesRepo.delete(service_id);
      return res.status(200).json({ success: true, message: "Service deleted successfully" });
    } catch (error) {
      console.error("[ServicesController.deleteService]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  // --- Orders ---
  static async purchaseService(req, res) {
    try {
      const buyer_id = req.user.user_id;
      const { service_id } = req.body;

      if (!service_id) {
        return res.status(400).json({ error: "Service ID is required" });
      }

      const service = await ServicesRepo.findById(service_id);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      const orderData = {
        service_id,
        buyer_id,
        amount: service.price,
        status: 'pending'
      };

      const order = await ServicesRepo.createOrder(orderData);
      return res.status(201).json({ success: true, data: order });
    } catch (error) {
      console.error("[ServicesController.purchaseService]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBuyerOrders(req, res) {
    try {
      const buyer_id = req.user.user_id;
      const orders = await ServicesRepo.findOrdersByBuyer(buyer_id);
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("[ServicesController.getBuyerOrders]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async getSellerOrders(req, res) {
    try {
      const seller_id = req.user.user_id;
      const orders = await ServicesRepo.findOrdersBySeller(seller_id);
      return res.status(200).json({ success: true, data: orders });
    } catch (error) {
      console.error("[ServicesController.getSellerOrders]:", error);
      return res.status(500).json({ error: error.message });
    }
  }

  static async updateOrderStatus(req, res) {
    try {
      const { status } = req.body;
      const order_id = req.params.id;

      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }

      const updated = await ServicesRepo.updateOrderStatus(order_id, status);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("[ServicesController.updateOrderStatus]:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}
