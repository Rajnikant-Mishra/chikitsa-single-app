import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import auth from "./modules/admin/admin.routes.js";
import accessoriesRoutes from "./modules/accessories/accessories.routes.js";
import rentalRoutes from "./modules/rentalmaster/master.routes.js";
import deviceRoutes from "./modules/device/device.routes.js";
import careCenterRoutes from "./modules/carecenter/carecenter.routes.js";
import referenceRoutes from "./modules/reference/reference.routes.js";
import deliveryExecutiveRoutes from "./modules/deliveryexecutive/deliveryexecutive.routes.js";

import activityLogs from "./modules/activityLog/activityLog.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);

// Logger
app.use(morgan("dev"));

// Body parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// CORS
app.use(
  cors({
    origin: ["http://localhost:5173", "https://app.chikitsa.life"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

// Static files
app.use(express.static(path.join(__dirname, "public")));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", auth);
app.use("/api/accessori", accessoriesRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/carecenters", careCenterRoutes);
app.use("/api/references", referenceRoutes);
app.use("/api/delivery-executives", deliveryExecutiveRoutes);

app.use("/api/activity-logs", activityLogs);

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Chikitsa API is running",
  });
});

export default app;
