// import activityRepository from "./activityLog.repository.js";

// class ActivityService {
//   async logActivity(data, options = {}) {
//     const { action, module, description, actor_name, actor_role, metadata } = data;

//     if (!action || !action.trim()) {
//       throw new Error("Action is required.");
//     }
//     if (!module || !module.trim()) {
//       throw new Error("Module is required.");
//     }
//     if (!description || !description.trim()) {
//       throw new Error("Description is required.");
//     }

//     return await activityRepository.create(
//       {
//         action: action.trim(),
//         module: module.trim(),
//         description: description.trim(),
//         actor_name: actor_name?.trim() || "System Admin",
//         actor_role: actor_role?.trim() || "admin",
//         metadata: metadata || {},
//       },
//       options
//     );
//   }

//   async getAllActivities({ page = 1, limit = 50 } = {}) {
//     const parsedPage = Math.max(1, parseInt(page, 10) || 1);
//     const parsedLimit = Math.max(1, parseInt(limit, 10) || 50);
//     const offset = (parsedPage - 1) * parsedLimit;

//     const { rows, count } = await activityRepository.findAll({
//       limit: parsedLimit,
//       offset,
//     });

//     return {
//       total: count,
//       page: parsedPage,
//       limit: parsedLimit,
//       totalPages: Math.ceil(count / parsedLimit),
//       logs: rows,
//     };
//   }

//   async getActivityById(id) {
//     const activity = await activityRepository.findById(id);
//     if (!activity) {
//       throw new Error(`Activity log with ID ${id} not found.`);
//     }
//     return activity;
//   }
// }

// export default new ActivityService();



import activityRepository from "./activityLog.repository.js";

class ActivityService {
  async logActivity(data, options = {}) {
    const { action, module, description, actor_name, actor_role, metadata } = data;

    if (!action || !action.trim()) {
      throw new Error("Action is required.");
    }
    if (!module || !module.trim()) {
      throw new Error("Module is required.");
    }
    if (!description || !description.trim()) {
      throw new Error("Description is required.");
    }

    return await activityRepository.create(
      {
        action: action.trim(),
        module: module.trim(),
        description: description.trim(),
        actor_name: actor_name?.trim() || "System Admin",
        actor_role: actor_role?.trim() || "admin",
        metadata: metadata || {},
      },
      options
    );
  }

  async getAllActivities({ page = 1, limit = 50, search = "" } = {}) {
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.max(1, parseInt(limit, 10) || 50);
    const offset = (parsedPage - 1) * parsedLimit;

    const { rows, count } = await activityRepository.findAll({
      search,
      limit: parsedLimit,
      offset,
    });

    return {
      total: count,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(count / parsedLimit),
      logs: rows,
    };
  }

  async getActivityById(id) {
    const activity = await activityRepository.findById(id);
    if (!activity) {
      throw new Error(`Activity log with ID ${id} not found.`);
    }
    return activity;
  }
}

export default new ActivityService();