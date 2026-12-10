

import careCenterService from "./carecenter.service.js";

class CareCenterController {
  async create(req, res) {
    try {
      const carecenter = await careCenterService.createCareCenter(req.body);

      return res.status(201).json({
        success: true,
        message: "Care Center created successfully.",
        data: carecenter,
      });
    } catch (error) {
      console.error("Care Center Create Error:", error);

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
      const carecenters = await careCenterService.getAllCareCenters();
      return res.status(200).json({
        success: true,
        data: carecenters,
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
      const carecenter = await careCenterService.getCareCenterById(req.params.id);
      return res.status(200).json({
        success: true,
        data: carecenter,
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
      const carecenter = await careCenterService.updateCareCenter(
        req.params.id,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "Care Center updated successfully.",
        data: carecenter,
      });
    } catch (error) {
      console.error("Care Center Update Error:", error);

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
      await careCenterService.deleteCareCenter(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Care Center deleted successfully.",
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new CareCenterController();