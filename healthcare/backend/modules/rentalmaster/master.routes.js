

// import express from "express";
// import {
//   createRental,
//   getAllRentals,
//   getAllRentalsIncludingDeleted,
//   getRentalById,
//   updateRental,
//   deleteRental,
//   restoreRental,
// } from "./master.controller.js";

// import { auth } from "../../middleware/auth.middleware.js";
// import upload from "../../middleware/upload.js";

// const router = express.Router();

// router.post(
//   "/",
//   auth(["admin"]),
//   upload.fields([{ name: "asset_photos", maxCount: 10 }]),
//   createRental,
// );

// router.get("/", auth(["admin"]), getAllRentals);

// // New Route: Get all rentals including soft-deleted ones
// router.get("/with-deleted", auth(["admin"]), getAllRentalsIncludingDeleted);

// router.get("/:id", auth(["admin"]), getRentalById);

// router.put(
//   "/:id",
//   auth(["admin"]),
//   upload.fields([{ name: "asset_photos", maxCount: 10 }]),
//   updateRental,
// );

// router.delete("/:id", auth(["admin"]), deleteRental);

// // Restore Route for Soft Deleted Records
// router.post("/:id/restore", auth(["admin"]), restoreRental);

// export default router;




import express from "express";
import {
  createRental,
  getAllRentals,
  getAllRentalsIncludingDeleted,
  getRentalById,
  updateRental,
  deleteRental,
  restoreRental,
  getPendingRequests,
  getHistoryTrail,
  reviewDeemedRequest,
  updateHighlightColor,
  getComments,
  addComment,
  getNotifications,
  markNotificationsRead,
} from "./master.controller.js";

import { auth } from "../../middleware/auth.middleware.js";
import upload from "../../middleware/upload.js";

const router = express.Router();

const ALL_ROLES = ["admin", "delivery_express", "care_center", "referral"];
const STAFF_ROLES = ["admin", "delivery_express"];

// Notifications
router.get("/notifications/list", auth(ALL_ROLES), getNotifications);
router.post("/notifications/read", auth(ALL_ROLES), markNotificationsRead);

// Deemed Requests & History Trail
router.get("/requests/pending", auth(STAFF_ROLES), getPendingRequests);
router.post("/requests/:requestId/review", auth(["admin"]), reviewDeemedRequest);
router.get("/:id/history", auth(STAFF_ROLES), getHistoryTrail);

// Comments (Live for Delivery Express, Referral, Care Center & Admin - No approval needed)
router.get("/:id/comments", auth(ALL_ROLES), getComments);
router.post("/:id/comments", auth(ALL_ROLES), addComment);

// Highlight Color
router.patch("/:id/highlight", auth(STAFF_ROLES), updateHighlightColor);

// Core CRUD
router.post(
  "/",
  auth(STAFF_ROLES),
  upload.fields([{ name: "asset_photos", maxCount: 10 }]),
  createRental
);

router.get("/", auth(ALL_ROLES), getAllRentals);
router.get("/with-deleted", auth(["admin"]), getAllRentalsIncludingDeleted);
router.get("/:id", auth(ALL_ROLES), getRentalById);

router.put(
  "/:id",
  auth(STAFF_ROLES),
  upload.fields([{ name: "asset_photos", maxCount: 10 }]),
  updateRental
);

router.delete("/:id", auth(["admin"]), deleteRental);
router.post("/:id/restore", auth(["admin"]), restoreRental);

export default router;