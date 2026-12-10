// import activityService from "./activityLog.service.js";

// class ActivityController {
//   async create(req, res) {
//     try {
//       const activity = await activityService.logActivity(req.body);

//       return res.status(201).json({
//         success: true,
//         message: "Activity logged successfully.",
//         data: activity,
//       });
//     } catch (error) {
//       console.error("Activity log create error:", error);

//       const detailedMessage = error.errors
//         ? error.errors.map((e) => `${e.path}: ${e.message}`).join(", ")
//         : error.message;

//       return res.status(400).json({
//         success: false,
//         message: detailedMessage || "Validation error",
//       });
//     }
//   }

//   async getAll(req, res) {
//     try {
//       const { page, limit } = req.query;
//       const result = await activityService.getAllActivities({ page, limit });

//       return res.status(200).json({
//         success: true,
//         message: "Activity logs fetched successfully.",
//         ...result,
//       });
//     } catch (error) {
//       console.error("Get activity logs error:", error);
//       return res.status(500).json({
//         success: false,
//         message: error.message || "Failed to fetch activity logs.",
//       });
//     }
//   }

//   async getById(req, res) {
//     try {
//       const activity = await activityService.getActivityById(req.params.id);
//       return res.status(200).json({
//         success: true,
//         message: "Activity log fetched successfully.",
//         data: activity,
//       });
//     } catch (error) {
//       return res.status(404).json({
//         success: false,
//         message: error.message,
//       });
//     }
//   }
// }

// export default new ActivityController();






import activityService from "./activityLog.service.js";

class ActivityController {
  async create(req, res) {
    try {
      const activity = await activityService.logActivity(req.body);

      return res.status(201).json({
        success: true,
        message: "Activity logged successfully.",
        data: activity,
      });
    } catch (error) {
      console.error("Activity log create error:", error);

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
      const { page, limit, search } = req.query;
      const result = await activityService.getAllActivities({ page, limit, search });

      return res.status(200).json({
        success: true,
        message: "Activity logs fetched successfully.",
        ...result,
      });
    } catch (error) {
      console.error("Get activity logs error:", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch activity logs.",
      });
    }
  }

  async getById(req, res) {
    try {
      const activity = await activityService.getActivityById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Activity log fetched successfully.",
        data: activity,
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }
}

export default new ActivityController();