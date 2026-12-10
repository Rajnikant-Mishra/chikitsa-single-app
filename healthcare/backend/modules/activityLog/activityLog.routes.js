import express from "express";
import activityController from "./activityLog.controller.js";
import { auth } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", auth(["admin"]), activityController.create);
router.get("/", auth(["admin"]), activityController.getAll);
router.get("/:id", auth(["admin"]), activityController.getById);

export default router;