
import CareCenter from "./carecenter.model.js";

class CareCenterRepository {
  async create(data, options = {}) {
    return await CareCenter.create(data, options);
  }

  async findAll() {
    return await CareCenter.findAll({
      order: [["carecenter_id", "DESC"]],
    });
  }

  async findById(id) {
    return await CareCenter.findByPk(id);
  }

  async findByName(carecenter_name) {
    return await CareCenter.findOne({
      where: { carecenter_name },
    });
  }

  async update(id, data, options = {}) {
    return await CareCenter.update(data, {
      where: { carecenter_id: id },
      ...options,
    });
  }

  async delete(id, options = {}) {
    return await CareCenter.destroy({
      where: { carecenter_id: id },
      ...options,
    });
  }
}

export default new CareCenterRepository();