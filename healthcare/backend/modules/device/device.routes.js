// src/modules/device/device.routes.js

import express from "express";

import deviceController from "./device.controller.js";

import { auth } from "../../middleware/auth.middleware.js";

const router = express.Router();

// /**
//  * CREATE DEVICE
//  */
// router.post("/", auth(["admin"]), deviceController.create);

// /**
//  * GET ALL DEVICES
//  */
// router.get("/", auth(["admin"]), deviceController.getAll);

// /**
//  * GET DEVICE BY ID
//  */
// router.get("/:id", auth(["admin"]), deviceController.getById);

// /**
//  * UPDATE DEVICE
//  */
// router.put("/:id", auth(["admin"]), deviceController.update);

// /**
//  * DELETE DEVICE
//  */
// router.delete("/:id", auth(["admin"]), deviceController.delete);


router.post("/", auth(["admin"]), deviceController.create);
router.get("/", auth(["admin", "delivery_express"]), deviceController.getAll);
router.get("/:id", auth(["admin", "delivery_express"]), deviceController.getById);
router.put("/:id", auth(["admin"]), deviceController.update);
router.delete("/:id", auth(["admin"]), deviceController.delete);

export default router;
