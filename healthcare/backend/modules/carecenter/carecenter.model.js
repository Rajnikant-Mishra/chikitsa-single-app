

// import { DataTypes } from "sequelize";
// import sequelize from "../../config/db.js";

// const CareCenter = sequelize.define(
//   "CareCenter",
//   {
//     carecenter_id: {
//       type: DataTypes.INTEGER,
//       autoIncrement: true,
//       primaryKey: true,
//     },

//     carecenter_name: {
//       type: DataTypes.STRING(150),
//       allowNull: false,
//       unique: true,
//     },

//     password: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },

//     address: {
//       type: DataTypes.TEXT,
//       allowNull: false,
//     },

//     mobile_number: {
//       type: DataTypes.STRING(15),
//       allowNull: false,
//     },

//     alternative_mobile_number: {
//       type: DataTypes.STRING(15),
//       allowNull: true,
//     },

//     status: {
//       type: DataTypes.ENUM("active", "inactive"),
//       allowNull: false,
//       defaultValue: "active",
//     },
//   },
//   {
//     tableName: "carecenters",
//     timestamps: true,
//     createdAt: "created_at",
//     updatedAt: "updated_at",
//   }
// );

// export default CareCenter;





import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const CareCenter = sequelize.define(
  "CareCenter",
  {
    carecenter_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    carecenter_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    // Incharge 1
    incharge1_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    incharge1_designation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    incharge1_mobile: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },
    incharge1_password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    // Incharge 2
    incharge2_name: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    incharge2_designation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    incharge2_mobile: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    incharge2_password: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    // Private Internal Note for ODCOM
    internal_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    // Legacy fields kept nullable for backward compatibility
    password: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mobile_number: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    alternative_mobile_number: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    tableName: "carecenters",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default CareCenter;