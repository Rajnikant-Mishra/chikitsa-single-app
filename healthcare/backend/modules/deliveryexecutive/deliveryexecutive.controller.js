

import deliveryExecutiveService from "./deliveryexecutive.service.js";

class DeliveryExecutiveController {
  async create(req, res) {
    try {
      const executive =
        await deliveryExecutiveService.createDeliveryExecutive(req.body);

      return res.status(201).json({
        success: true,
        message: "Delivery Executive created successfully.",
        data: executive,
      });
    } catch (error) {
      console.error("Delivery Executive create error:", error);

      // Extracts the specific invalid field instead of a generic "Validation error"
      const detailedMessage = error.errors
        ? error.errors.map((e) => `${e.path}: ${e.message}`).join(", ")
        : error.message;

      return res.status(400).json({
        success: false,
        message: detailedMessage || "Validation error",
      });
    }
  }

  async getAll(req, res) {
    try {
      const executives =
        await deliveryExecutiveService.getAllDeliveryExecutives();

      return res.status(200).json({
        success: true,
        data: executives,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getById(req, res) {
    try {
      const executive =
        await deliveryExecutiveService.getDeliveryExecutiveById(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        data: executive,
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  async update(req, res) {
    try {
      const executive =
        await deliveryExecutiveService.updateDeliveryExecutive(
          req.params.id,
          req.body
        );

      return res.status(200).json({
        success: true,
        message: "Delivery Executive updated successfully.",
        data: executive,
      });
    } catch (error) {
      console.error("Delivery Executive update error:", error);

      const detailedMessage = error.errors
        ? error.errors.map((e) => `${e.path}: ${e.message}`).join(", ")
        : error.message;

      return res.status(400).json({
        success: false,
        message: detailedMessage || "Validation error",
      });
    }
  }

  async delete(req, res) {
    try {
      await deliveryExecutiveService.deleteDeliveryExecutive(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Delivery Executive deleted successfully.",
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new DeliveryExecutiveController();