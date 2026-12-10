// src/modules/rentalmaster/requisitionRequest.model.js
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const RequisitionRequest = sequelize.define(
  "RequisitionRequest",
  {
    request_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    rental_id: { type: DataTypes.INTEGER, allowNull: false },
    action_type: { type: DataTypes.ENUM("CREATE", "UPDATE"), defaultValue: "UPDATE" },
    proposed_data: { type: DataTypes.JSON, allowNull: false },
    changes_diff: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    status: { type: DataTypes.ENUM("PENDING", "APPROVED", "REJECTED"), defaultValue: "PENDING" },
    requested_by_id: { type: DataTypes.INTEGER, allowNull: true },
    requested_by_name: { type: DataTypes.STRING(100), allowNull: false },
    requested_by_role: { type: DataTypes.STRING(50), allowNull: false },
    reviewed_by_name: { type: DataTypes.STRING(100), allowNull: true },
    reviewed_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: "requisition_requests",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default RequisitionRequest;