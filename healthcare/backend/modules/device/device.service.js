
// src/modules/device/device.service.js

import deviceRepository from "./device.repository.js";

class DeviceService {
  /**
   * Validate device ID
   */
  validateId(id) {
    const deviceId = Number(id);

    if (!Number.isInteger(deviceId) || deviceId <= 0) {
      throw new Error("Invalid device ID.");
    }

    return deviceId;
  }

  /**
   * Normalize device name
   */
  normalizeDeviceName(device_name) {
    if (
      typeof device_name !== "string" ||
      !device_name.trim()
    ) {
      throw new Error("Device name is required.");
    }

    return device_name.trim();
  }

  /**
   * Normalize accessories
   *
   * Example:
   *
   * [
   *   "Oxygen Mask",
   *   "Nasal Cannula",
   *   "Power Cable"
   * ]
   */
  normalizeAccessories(accessories) {
    // If accessories are not provided
    if (
      accessories === undefined ||
      accessories === null
    ) {
      return [];
    }

    // Accessories must be an array
    if (!Array.isArray(accessories)) {
      throw new Error(
        "Accessories must be an array."
      );
    }

    // Clean values
    const cleanedAccessories = accessories
      .map((accessory) => {
        if (typeof accessory !== "string") {
          throw new Error(
            "Each accessory must be a string."
          );
        }

        return accessory.trim();
      })
      .filter(Boolean);

    // Remove duplicate accessories
    return [...new Set(cleanedAccessories)];
  }

  /**
   * Validate status
   */
  validateStatus(status) {
    if (
      status !== "active" &&
      status !== "inactive"
    ) {
      throw new Error(
        "Status must be either 'active' or 'inactive'."
      );
    }

    return status;
  }

  /**
   * CREATE DEVICE
   */
  async createDevice(data) {
    const {
      device_name,
      accessories,
      status = "active",
    } = data;

    // Device name
    const normalizedName =
      this.normalizeDeviceName(device_name);

    // Check duplicate
    const existingDevice =
      await deviceRepository.findByName(
        normalizedName
      );

    if (existingDevice) {
      throw new Error(
        `Device '${normalizedName}' already exists.`
      );
    }

    // Accessories
    const normalizedAccessories =
      this.normalizeAccessories(accessories);

    // Status
    const normalizedStatus =
      this.validateStatus(status);

    // Create
    return await deviceRepository.create({
      device_name: normalizedName,
      accessories: normalizedAccessories,
      status: normalizedStatus,
    });
  }

  /**
   * GET ALL DEVICES
   */
  async getAllDevices() {
    return await deviceRepository.findAll();
  }

  /**
   * GET DEVICE BY ID
   */
  async getDeviceById(id) {
    const deviceId = this.validateId(id);

    const device =
      await deviceRepository.findById(deviceId);

    if (!device) {
      throw new Error(
        `Device ID ${deviceId} not found.`
      );
    }

    return device;
  }

  /**
   * UPDATE DEVICE
   */
  async updateDevice(id, data) {
    const deviceId = this.validateId(id);

    // Check existing device
    const existingDevice =
      await deviceRepository.findById(deviceId);

    if (!existingDevice) {
      throw new Error(
        `Device ID ${deviceId} not found.`
      );
    }

    const updateData = {};

    /**
     * DEVICE NAME
     */
    if (data.device_name !== undefined) {
      const normalizedName =
        this.normalizeDeviceName(
          data.device_name
        );

      // Check duplicate name
      if (
        normalizedName !==
        existingDevice.device_name
      ) {
        const duplicateDevice =
          await deviceRepository.findByName(
            normalizedName
          );

        if (
          duplicateDevice &&
          duplicateDevice.device_id !== deviceId
        ) {
          throw new Error(
            `Device '${normalizedName}' already exists.`
          );
        }
      }

      updateData.device_name =
        normalizedName;
    }

    /**
     * ACCESSORIES
     */
    if (data.accessories !== undefined) {
      updateData.accessories =
        this.normalizeAccessories(
          data.accessories
        );
    }

    /**
     * STATUS
     */
    if (data.status !== undefined) {
      updateData.status =
        this.validateStatus(data.status);
    }

    /**
     * Prevent empty update
     */
    if (Object.keys(updateData).length === 0) {
      throw new Error(
        "No valid fields provided for update."
      );
    }

    // Update
    await deviceRepository.update(
      deviceId,
      updateData
    );

    // Return updated device
    return await deviceRepository.findById(
      deviceId
    );
  }

  /**
   * DELETE DEVICE
   */
  async deleteDevice(id) {
    const deviceId = this.validateId(id);

    // Check device
    const device =
      await deviceRepository.findById(deviceId);

    if (!device) {
      throw new Error(
        `Device ID ${deviceId} not found.`
      );
    }

    // Delete
    await deviceRepository.delete(deviceId);

    return true;
  }
}

export default new DeviceService();