


// import bcrypt from "bcrypt";
// import sequelize from "../../config/db.js";
// import deliveryExecutiveRepository from "./deliveryexecutive.repository.js";
// import userRepository from "../admin/admin.repository.js";

// class DeliveryExecutiveService {
//   async createDeliveryExecutive(data) {
//     const {
//       delivery_name,
//       mobile_number,
//       password,
//       status,
//     } = data;

//     // 1. Validation checks
//     if (!delivery_name?.trim()) {
//       throw new Error("Delivery executive name is required.");
//     }

//     if (!mobile_number?.trim()) {
//       throw new Error("Mobile number is required.");
//     }

//     if (!password || !password.trim()) {
//       throw new Error("Password is required.");
//     }

//     const cleanName = delivery_name.trim();
//     const cleanMobile = mobile_number.replace(/\s+/g, "").trim();
//     const plainPassword = password.trim();
//     const cleanStatus = status?.toLowerCase() === "inactive" ? "inactive" : "active";

//     // 2. Uniqueness Checks
//     const existingExecutive = await deliveryExecutiveRepository.findByName(cleanName);
//     if (existingExecutive) {
//       throw new Error(`Delivery Executive '${cleanName}' already exists.`);
//     }

//     const existingUser = await userRepository.findByMobile(cleanMobile);
//     if (existingUser) {
//       throw new Error(`Mobile number '${cleanMobile}' is already registered as a user.`);
//     }

//     // 3. Database Transaction
//     const transaction = await sequelize.transaction();

//     try {
//       const password_hash = await bcrypt.hash(plainPassword, 10);

//       // Deterministic placeholder email prevents "email: email must be unique" collisions
//       const dummyEmail = `delivery_${cleanMobile}@delivery.odcom.local`;

//       // Create Admin / User auth entry
//       const user = await userRepository.create(
//         {
//           name: cleanName,
//           email: dummyEmail,
//           mobile_number: cleanMobile,
//           password_hash,
//           role: "user",
//           status: cleanStatus === "active",
//         },
//         { transaction }
//       );

//       // Create Delivery Executive record
//       const executive = await deliveryExecutiveRepository.create(
//         {
//           delivery_name: cleanName,
//           mobile_number: cleanMobile,
//           password: plainPassword,
//           status: cleanStatus,
//         },
//         { transaction }
//       );

//       await transaction.commit();

//       return {
//         ...(executive.toJSON ? executive.toJSON() : executive),
//         user_id: user.user_id,
//       };
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }

//   async getAllDeliveryExecutives() {
//     return await deliveryExecutiveRepository.findAll();
//   }

//   async getDeliveryExecutiveById(id) {
//     const executive = await deliveryExecutiveRepository.findById(id);

//     if (!executive) {
//       throw new Error(`Delivery Executive ID ${id} not found.`);
//     }

//     return executive;
//   }

//   async updateDeliveryExecutive(id, data) {
//     const executive = await this.getDeliveryExecutiveById(id);
//     const oldMobile = executive.mobile_number;

//     const updatePayload = { ...data };
//     const adminUpdatePayload = {};

//     // 1. Name Check
//     if (data.delivery_name && data.delivery_name.trim() !== executive.delivery_name) {
//       const cleanName = data.delivery_name.trim();
//       const existing = await deliveryExecutiveRepository.findByName(cleanName);
//       if (existing) {
//         throw new Error(`Delivery Executive '${cleanName}' already exists.`);
//       }
//       updatePayload.delivery_name = cleanName;
//       adminUpdatePayload.name = cleanName;
//     }

//     // 2. Mobile Check
//     if (data.mobile_number) {
//       const cleanMobile = data.mobile_number.replace(/\s+/g, "").trim();
//       if (cleanMobile !== executive.mobile_number) {
//         const existingUser = await userRepository.findByMobile(cleanMobile);
//         if (existingUser) {
//           throw new Error(`Mobile number '${cleanMobile}' is already registered.`);
//         }
//         updatePayload.mobile_number = cleanMobile;
//         adminUpdatePayload.mobile_number = cleanMobile;
//         adminUpdatePayload.email = `delivery_${cleanMobile}@delivery.odcom.local`;
//       }
//     }

//     // 3. Password Check
//     if (data.password && data.password.trim()) {
//       const cleanPassword = data.password.trim();
//       updatePayload.password = cleanPassword;
//       adminUpdatePayload.password_hash = await bcrypt.hash(cleanPassword, 10);
//     }

//     // 4. Status Check
//     if (data.status) {
//       const cleanStatus = data.status.toLowerCase() === "inactive" ? "inactive" : "active";
//       updatePayload.status = cleanStatus;
//       adminUpdatePayload.status = cleanStatus === "active";
//     }

//     // 5. Atomic Update via Transaction
//     const transaction = await sequelize.transaction();

//     try {
//       await deliveryExecutiveRepository.update(id, updatePayload, { transaction });

//       if (Object.keys(adminUpdatePayload).length > 0) {
//         await userRepository.updateByMobile(oldMobile, adminUpdatePayload, { transaction });
//       }

//       await transaction.commit();

//       return await deliveryExecutiveRepository.findById(id);
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }

//   async deleteDeliveryExecutive(id) {
//     const executive = await this.getDeliveryExecutiveById(id);

//     const transaction = await sequelize.transaction();
//     try {
//       await deliveryExecutiveRepository.delete(id, { transaction });
//       await userRepository.deleteByMobile(executive.mobile_number, { transaction });

//       await transaction.commit();
//       return true;
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }
// }

// export default new DeliveryExecutiveService();



import bcrypt from "bcrypt";
import sequelize from "../../config/db.js";
import deliveryExecutiveRepository from "./deliveryexecutive.repository.js";
import userRepository from "../admin/admin.repository.js";

class DeliveryExecutiveService {
  async createDeliveryExecutive(data) {
    const { delivery_name, mobile_number, password, status } = data;

    if (!delivery_name?.trim()) throw new Error("Delivery executive name is required.");
    if (!mobile_number?.trim()) throw new Error("Mobile number is required.");
    if (!password || !password.trim()) throw new Error("Password is required.");

    const cleanName = delivery_name.trim();
    const cleanMobile = mobile_number.replace(/\s+/g, "").trim();
    const plainPassword = password.trim();
    const cleanStatus = status?.toLowerCase() === "inactive" ? "inactive" : "active";

    const existingExecutive = await deliveryExecutiveRepository.findByName(cleanName);
    if (existingExecutive) {
      throw new Error(`Delivery Executive '${cleanName}' already exists.`);
    }

    const existingUser = await userRepository.findByMobile(cleanMobile);
    if (existingUser) {
      throw new Error(`Mobile number '${cleanMobile}' is already registered as a user.`);
    }

    const transaction = await sequelize.transaction();

    try {
      const executive = await deliveryExecutiveRepository.create(
        {
          delivery_name: cleanName,
          mobile_number: cleanMobile,
          password: plainPassword,
          status: cleanStatus,
        },
        { transaction }
      );

      const password_hash = await bcrypt.hash(plainPassword, 10);
      const dummyEmail = `delivery_${cleanMobile}@delivery.odcom.local`;

      const user = await userRepository.create(
        {
          name: cleanName,
          email: dummyEmail,
          mobile_number: cleanMobile,
          password_hash,
          role: "delivery_express",
          entity_id: executive.delivery_executive_id,
          status: cleanStatus === "active",
        },
        { transaction }
      );

      await transaction.commit();

      return {
        ...(executive.toJSON ? executive.toJSON() : executive),
        user_id: user.user_id,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAllDeliveryExecutives() {
    return await deliveryExecutiveRepository.findAll();
  }

  async getDeliveryExecutiveById(id) {
    const executive = await deliveryExecutiveRepository.findById(id);
    if (!executive) {
      throw new Error(`Delivery Executive ID ${id} not found.`);
    }
    return executive;
  }

  async updateDeliveryExecutive(id, data) {
    const executive = await this.getDeliveryExecutiveById(id);
    const oldMobile = executive.mobile_number;

    const updatePayload = { ...data };
    const adminUpdatePayload = {
      role: "delivery_express",
      entity_id: executive.delivery_executive_id,
    };

    if (data.delivery_name && data.delivery_name.trim() !== executive.delivery_name) {
      const cleanName = data.delivery_name.trim();
      const existing = await deliveryExecutiveRepository.findByName(cleanName);
      if (existing) {
        throw new Error(`Delivery Executive '${cleanName}' already exists.`);
      }
      updatePayload.delivery_name = cleanName;
      adminUpdatePayload.name = cleanName;
    }

    if (data.mobile_number) {
      const cleanMobile = data.mobile_number.replace(/\s+/g, "").trim();
      if (cleanMobile !== executive.mobile_number) {
        const existingUser = await userRepository.findByMobile(cleanMobile);
        if (existingUser) {
          throw new Error(`Mobile number '${cleanMobile}' is already registered.`);
        }
        updatePayload.mobile_number = cleanMobile;
        adminUpdatePayload.mobile_number = cleanMobile;
        adminUpdatePayload.email = `delivery_${cleanMobile}@delivery.odcom.local`;
      }
    }

    if (data.password && data.password.trim()) {
      const cleanPassword = data.password.trim();
      updatePayload.password = cleanPassword;
      adminUpdatePayload.password_hash = await bcrypt.hash(cleanPassword, 10);
    }

    if (data.status) {
      const cleanStatus = data.status.toLowerCase() === "inactive" ? "inactive" : "active";
      updatePayload.status = cleanStatus;
      adminUpdatePayload.status = cleanStatus === "active";
    }

    const transaction = await sequelize.transaction();

    try {
      await deliveryExecutiveRepository.update(id, updatePayload, { transaction });
      await userRepository.updateByMobile(oldMobile, adminUpdatePayload, { transaction });

      await transaction.commit();
      return await deliveryExecutiveRepository.findById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteDeliveryExecutive(id) {
    const executive = await this.getDeliveryExecutiveById(id);

    const transaction = await sequelize.transaction();
    try {
      await deliveryExecutiveRepository.delete(id, { transaction });
      await userRepository.deleteByMobile(executive.mobile_number, { transaction });

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export default new DeliveryExecutiveService();