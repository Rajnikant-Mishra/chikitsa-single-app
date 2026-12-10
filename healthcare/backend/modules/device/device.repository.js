
// src/modules/device/device.repository.js

import Device from "./device.model.js";

class DeviceRepository {
  /**
   * Create device
   */
  async create(data) {
    return await Device.create(data);
  }

  /**
   * Get all devices
   */
  async findAll() {
    return await Device.findAll({
      order: [["device_id", "DESC"]],
    });
  }

  /**
   * Get device by ID
   */
  async findById(device_id) {
    return await Device.findByPk(device_id);
  }

  /**
   * Find device by name
   */
  async findByName(device_name) {
    return await Device.findOne({
      where: {
        device_name,
      },
    });
  }

  /**
   * Update device
   */
  async update(device_id, data) {
    return await Device.update(data, {
      where: {
        device_id,
      },
    });
  }

  /**
   * Delete device
   */
  async delete(device_id) {
    return await Device.destroy({
      where: {
        device_id,
      },
    });
  }
}

export default new DeviceRepository();