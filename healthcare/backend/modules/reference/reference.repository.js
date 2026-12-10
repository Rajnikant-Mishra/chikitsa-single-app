import Reference from "./reference.model.js";

class ReferenceRepository {
  async create(data, options = {}) {
    return await Reference.create(data, options);
  }

  async findAll() {
    return await Reference.findAll({
      order: [["reference_id", "DESC"]],
    });
  }

  async findById(id) {
    return await Reference.findByPk(id);
  }

  async findByDoctorName(doctor_name) {
    return await Reference.findOne({
      where: { doctor_name },
    });
  }

  async update(id, data, options = {}) {
    return await Reference.update(data, {
      where: {
        reference_id: id,
      },
      ...options,
    });
  }

  async delete(id, options = {}) {
    return await Reference.destroy({
      where: {
        reference_id: id,
      },
      ...options,
    });
  }
}

export default new ReferenceRepository();