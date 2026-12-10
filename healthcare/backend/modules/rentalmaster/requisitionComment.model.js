// src/modules/rentalmaster/requisitionComment.model.js
import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const RequisitionComment = sequelize.define(
  "RequisitionComment",
  {
    comment_id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    rental_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    user_name: { type: DataTypes.STRING(100), allowNull: false },
    user_role: { type: DataTypes.STRING(50), allowNull: false },
    comment_text: { type: DataTypes.TEXT, allowNull: false },
  },
  {
    tableName: "requisition_comments",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

export default RequisitionComment;