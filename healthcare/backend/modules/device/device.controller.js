

// src/modules/device/device.controller.js

import deviceService from "./device.service.js";

class DeviceController {
  /**
   * CREATE
   * POST /api/devices
   */
  async create(req, res) {
    try {
      const device =
        await deviceService.createDevice(
          req.body
        );

      return res.status(201).json({
        success: true,
        message:
          "Device created successfully.",
        data: device,
      });
    } catch (error) {
      console.error(
        "Create device error:",
        error
      );

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET ALL
   * GET /api/devices
   */
  async getAll(req, res) {
    try {
      const devices =
        await deviceService.getAllDevices();

      return res.status(200).json({
        success: true,
        message:
          "Devices fetched successfully.",
        count: devices.length,
        data: devices,
      });
    } catch (error) {
      console.error(
        "Get devices error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to fetch devices.",
        error: error.message,
      });
    }
  }

  /**
   * GET ONE
   * GET /api/devices/:id
   */
  async getById(req, res) {
    try {
      const device =
        await deviceService.getDeviceById(
          req.params.id
        );

      return res.status(200).json({
        success: true,
        message:
          "Device fetched successfully.",
        data: device,
      });
    } catch (error) {
      console.error(
        "Get device error:",
        error
      );

      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * UPDATE
   * PUT /api/devices/:id
   */
  async update(req, res) {
    try {
      const device =
        await deviceService.updateDevice(
          req.params.id,
          req.body
        );

      return res.status(200).json({
        success: true,
        message:
          "Device updated successfully.",
        data: device,
      });
    } catch (error) {
      console.error(
        "Update device error:",
        error
      );

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * DELETE
   * DELETE /api/devices/:id
   */
  async delete(req, res) {
    try {
      await deviceService.deleteDevice(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message:
          "Device deleted successfully.",
      });
    } catch (error) {
      console.error(
        "Delete device error:",
        error
      );

      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new DeviceController();