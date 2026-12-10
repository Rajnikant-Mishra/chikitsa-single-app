// import ActivityLog from "./activityLog.model.js";

// class ActivityRepository {
//   async create(data, options = {}) {
//     return await ActivityLog.create(data, options);
//   }

//   async findAll({ limit = 50, offset = 0 } = {}) {
//     return await ActivityLog.findAndCountAll({
//       order: [["activity_id", "DESC"]],
//       limit: Number(limit),
//       offset: Number(offset),
//     });
//   }

//   async findById(id) {
//     return await ActivityLog.findByPk(id);
//   }

//   async delete(id, options = {}) {
//     return await ActivityLog.destroy({
//       where: { activity_id: id },
//       ...options,
//     });
//   }
// }

// export default new ActivityRepository();






import { Op, Sequelize } from "sequelize";
import ActivityLog from "./activityLog.model.js";

class ActivityRepository {
  async create(data, options = {}) {
    return await ActivityLog.create(data, options);
  }

  async findAll({ search, limit = 50, offset = 0 } = {}) {
    const where = {};

    if (search && search.trim()) {
      const searchTerm = `%${search.trim()}%`;
      where[Op.or] = [
        { actor_name: { [Op.like]: searchTerm } },
        { actor_role: { [Op.like]: searchTerm } },
        { action: { [Op.like]: searchTerm } },
        { module: { [Op.like]: searchTerm } },
        { description: { [Op.like]: searchTerm } },
        // Search across created_at timestamp string
        Sequelize.where(
          Sequelize.cast(Sequelize.col("ActivityLog.created_at"), "CHAR"),
          { [Op.like]: searchTerm }
        ),
      ];
    }

    return await ActivityLog.findAndCountAll({
      where,
      order: [["activity_id", "DESC"]],
      limit: Number(limit),
      offset: Number(offset),
    });
  }

  async findById(id) {
    return await ActivityLog.findByPk(id);
  }

  async delete(id, options = {}) {
    return await ActivityLog.destroy({
      where: { activity_id: id },
      ...options,
    });
  }
}

export default new ActivityRepository();