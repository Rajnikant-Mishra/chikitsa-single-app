// src/modules/rentalmaster/notification.model.js
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const Notification = sequelize.define(
  "Notification",
  {
    notification_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    rental_id: { type: DataTypes.INTEGER, allowNull: false },
    actor_name: { type: DataTypes.STRING(100), allowNull: false },
    actor_role: { type: DataTypes.STRING(50), allowNull: false },
    message: { type: DataTypes.STRING(255), allowNull: false },
    is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    tableName: "notifications",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

export default Notification;