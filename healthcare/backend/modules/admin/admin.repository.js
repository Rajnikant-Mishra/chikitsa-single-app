import { Op } from "sequelize";
import User from "./admin.model.js";

class UserRepository {
  async create(data, options = {}) {
    return await User.create(data, options);
  }

  async findByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  async findByMobile(mobile_number) {
    return await User.findOne({ where: { mobile_number } });
  }

  async findByEmailOrMobile(identifier) {
    return await User.findOne({
      where: {
        [Op.or]: [{ email: identifier }, { mobile_number: identifier }],
      },
    });
  }

  async findById(id) {
    return await User.findByPk(id);
  }

  async updateByMobile(mobile_number, data, options = {}) {
    return await User.update(data, {
      where: { mobile_number },
      ...options,
    });
  }

  async deleteByMobile(mobile_number, options = {}) {
    return await User.destroy({
      where: { mobile_number },
      ...options,
    });
  }
}

export default new UserRepository();