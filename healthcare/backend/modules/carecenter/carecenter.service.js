
// import bcrypt from "bcrypt";
// import sequelize from "../../config/db.js";
// import careCenterRepository from "./carecenter.repository.js";
// import userRepository from "../admin/admin.repository.js";

// class CareCenterService {
//   async createCareCenter(data) {
//     const {
//       carecenter_name,
//       password,
//       address,
//       mobile_number,
//       alternative_mobile_number,
//       status,
//     } = data;

//     // 1. Mandatory Field Validations
//     if (!carecenter_name?.trim()) {
//       throw new Error("Care Center name is required.");
//     }
//     if (!password || !password.trim()) {
//       throw new Error("Password is required.");
//     }
//     if (!address?.trim()) {
//       throw new Error("Address is required.");
//     }
//     if (!mobile_number?.trim()) {
//       throw new Error("Mobile number is required.");
//     }

//     const cleanMobile = mobile_number.replace(/\s+/g, "").trim();
//     const cleanName = carecenter_name.trim();
//     const plainPassword = password.trim();
//     const cleanStatus = status?.toLowerCase() === "inactive" ? "inactive" : "active";

//     // 2. Uniqueness Checks
//     const existingCenter = await careCenterRepository.findByName(cleanName);
//     if (existingCenter) {
//       throw new Error(`Care Center '${cleanName}' already exists.`);
//     }

//     const existingUser = await userRepository.findByMobile(cleanMobile);
//     if (existingUser) {
//       throw new Error(`Mobile number '${cleanMobile}' is already registered as a user.`);
//     }

//     // 3. Prevent duplicate NULL/empty string collisions in admin.email
//     const generatedEmail = `care_${cleanMobile}@carecenter.odcom.local`;

//     // 4. Atomic Transaction across carecenters and admin tables
//     const transaction = await sequelize.transaction();

//     try {
//       const password_hash = await bcrypt.hash(plainPassword, 10);

//       // Create linked user login entry in admin table
//       const user = await userRepository.create(
//         {
//           name: cleanName,
//           email: generatedEmail, // Unique placeholder avoids "email must be unique" error
//           mobile_number: cleanMobile,
//           password_hash,
//           role: "user",
//           status: cleanStatus !== "inactive",
//         },
//         { transaction }
//       );

//       // Create care center profile entry
//       const careCenter = await careCenterRepository.create(
//         {
//           carecenter_name: cleanName,
//           password: plainPassword,
//           address: address.trim(),
//           mobile_number: cleanMobile,
//           alternative_mobile_number: alternative_mobile_number?.trim() || null,
//           status: cleanStatus,
//         },
//         { transaction }
//       );

//       await transaction.commit();

//       return {
//         ...(careCenter.toJSON ? careCenter.toJSON() : careCenter),
//         user_id: user.user_id,
//       };
//     } catch (err) {
//       await transaction.rollback();
//       throw err;
//     }
//   }

//   async getAllCareCenters() {
//     return await careCenterRepository.findAll();
//   }

//   async getCareCenterById(id) {
//     const carecenter = await careCenterRepository.findById(id);
//     if (!carecenter) {
//       throw new Error(`Care Center ID ${id} not found.`);
//     }
//     return carecenter;
//   }

//   // Synchronize updates across carecenters and admin tables
//   async updateCareCenter(id, data) {
//     const carecenter = await this.getCareCenterById(id);
//     const oldMobile = carecenter.mobile_number;

//     const updatePayload = { ...data };
//     const adminUpdatePayload = {};

//     // 1. Center Name Check
//     if (data.carecenter_name && data.carecenter_name.trim() !== carecenter.carecenter_name) {
//       const cleanName = data.carecenter_name.trim();
//       const existing = await careCenterRepository.findByName(cleanName);
//       if (existing) {
//         throw new Error(`Care Center '${cleanName}' already exists.`);
//       }
//       updatePayload.carecenter_name = cleanName;
//       adminUpdatePayload.name = cleanName;
//     }

//     // 2. Mobile Number Check
//     if (data.mobile_number && data.mobile_number.trim() !== carecenter.mobile_number) {
//       const cleanMobile = data.mobile_number.replace(/\s+/g, "").trim();
//       const existingUser = await userRepository.findByMobile(cleanMobile);
//       if (existingUser) {
//         throw new Error(`Mobile number '${cleanMobile}' is already registered.`);
//       }
//       updatePayload.mobile_number = cleanMobile;
//       adminUpdatePayload.mobile_number = cleanMobile;
//       adminUpdatePayload.email = `care_${cleanMobile}@carecenter.odcom.local`;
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
//       adminUpdatePayload.status = cleanStatus !== "inactive";
//     }

//     // 5. Clean text fields
//     if (updatePayload.address) {
//       updatePayload.address = updatePayload.address.trim();
//     }
//     if (updatePayload.alternative_mobile_number !== undefined) {
//       updatePayload.alternative_mobile_number =
//         updatePayload.alternative_mobile_number?.trim() || null;
//     }

//     // 6. Execute atomic update
//     const transaction = await sequelize.transaction();

//     try {
//       await careCenterRepository.update(id, updatePayload, { transaction });

//       if (Object.keys(adminUpdatePayload).length > 0) {
//         await userRepository.updateByMobile(oldMobile, adminUpdatePayload, { transaction });
//       }

//       await transaction.commit();
//       return await careCenterRepository.findById(id);
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }

//   async deleteCareCenter(id) {
//     const carecenter = await this.getCareCenterById(id);

//     const transaction = await sequelize.transaction();
//     try {
//       await careCenterRepository.delete(id, { transaction });
//       await userRepository.deleteByMobile(carecenter.mobile_number, { transaction });

//       await transaction.commit();
//       return true;
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }
// }

// export default new CareCenterService();





import bcrypt from "bcrypt";
import sequelize from "../../config/db.js";
import careCenterRepository from "./carecenter.repository.js";
import userRepository from "../admin/admin.repository.js";

class CareCenterService {
  async createCareCenter(data) {
    const {
      carecenter_name,
      address,
      incharge1_name,
      incharge1_designation,
      incharge1_mobile,
      incharge1_password,
      incharge2_name,
      incharge2_designation,
      incharge2_mobile,
      incharge2_password,
      internal_notes,
      status,
    } = data;

    if (!carecenter_name?.trim()) throw new Error("Care Center name is required.");
    if (!address?.trim()) throw new Error("Address is required.");
    if (!incharge1_name?.trim()) throw new Error("Incharge 1 Name is required.");
    if (!incharge1_mobile?.trim()) throw new Error("Incharge 1 Mobile number is required.");
    if (!incharge1_password?.trim()) throw new Error("Incharge 1 Password is required.");

    const cleanName = carecenter_name.trim();
    const cleanMobile1 = incharge1_mobile.replace(/\s+/g, "").trim();
    const cleanPass1 = incharge1_password.trim();

    const cleanMobile2 = incharge2_mobile ? incharge2_mobile.replace(/\s+/g, "").trim() : null;
    const cleanPass2 = incharge2_password ? incharge2_password.trim() : null;

    if (cleanMobile2 && !cleanPass2) {
      throw new Error("Incharge 2 Password is required when Incharge 2 Mobile is provided.");
    }
    if (cleanMobile2 && cleanMobile1 === cleanMobile2) {
      throw new Error("Incharge 1 and Incharge 2 mobile numbers cannot be identical.");
    }

    const cleanStatus = status?.toLowerCase() === "inactive" ? "inactive" : "active";

    // Uniqueness checks
    const existingCenter = await careCenterRepository.findByName(cleanName);
    if (existingCenter) {
      throw new Error(`Care Center '${cleanName}' already exists.`);
    }

    const existingUser1 = await userRepository.findByMobile(cleanMobile1);
    if (existingUser1) {
      throw new Error(`Incharge 1 mobile '${cleanMobile1}' is already registered.`);
    }

    if (cleanMobile2) {
      const existingUser2 = await userRepository.findByMobile(cleanMobile2);
      if (existingUser2) {
        throw new Error(`Incharge 2 mobile '${cleanMobile2}' is already registered.`);
      }
    }

    const transaction = await sequelize.transaction();

    try {
      const careCenter = await careCenterRepository.create(
        {
          carecenter_name: cleanName,
          address: address.trim(),
          incharge1_name: incharge1_name.trim(),
          incharge1_designation: incharge1_designation?.trim() || null,
          incharge1_mobile: cleanMobile1,
          incharge1_password: cleanPass1,
          incharge2_name: incharge2_name?.trim() || null,
          incharge2_designation: incharge2_designation?.trim() || null,
          incharge2_mobile: cleanMobile2,
          incharge2_password: cleanPass2,
          internal_notes: internal_notes?.trim() || null,
          mobile_number: cleanMobile1, // backward compatibility
          password: cleanPass1,
          status: cleanStatus,
        },
        { transaction }
      );

      // Create Incharge 1 Login
      const hash1 = await bcrypt.hash(cleanPass1, 10);
      await userRepository.create(
        {
          name: `${incharge1_name.trim()} (${cleanName})`,
          email: `care1_${cleanMobile1}@carecenter.odcom.local`,
          mobile_number: cleanMobile1,
          password_hash: hash1,
          role: "care_center",
          entity_id: careCenter.carecenter_id,
          status: cleanStatus === "active",
        },
        { transaction }
      );

      // Create Incharge 2 Login (if provided)
      if (cleanMobile2 && cleanPass2) {
        const hash2 = await bcrypt.hash(cleanPass2, 10);
        await userRepository.create(
          {
            name: `${(incharge2_name || "Incharge 2").trim()} (${cleanName})`,
            email: `care2_${cleanMobile2}@carecenter.odcom.local`,
            mobile_number: cleanMobile2,
            password_hash: hash2,
            role: "care_center",
            entity_id: careCenter.carecenter_id,
            status: cleanStatus === "active",
          },
          { transaction }
        );
      }

      await transaction.commit();
      return careCenter;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async getAllCareCenters(reqUser = null) {
    const centers = await careCenterRepository.findAll();
    // Hide internal_notes from non-admin users
    if (reqUser && reqUser.role !== "admin") {
      return centers.map((c) => {
        const json = c.toJSON ? c.toJSON() : { ...c };
        delete json.internal_notes;
        delete json.incharge1_password;
        delete json.incharge2_password;
        return json;
      });
    }
    return centers;
  }

  async getCareCenterById(id, reqUser = null) {
    const carecenter = await careCenterRepository.findById(id);
    if (!carecenter) {
      throw new Error(`Care Center ID ${id} not found.`);
    }
    if (reqUser && reqUser.role !== "admin") {
      const json = carecenter.toJSON ? carecenter.toJSON() : { ...carecenter };
      delete json.internal_notes;
      delete json.incharge1_password;
      delete json.incharge2_password;
      return json;
    }
    return carecenter;
  }

  async updateCareCenter(id, data) {
    const carecenter = await careCenterRepository.findById(id);
    if (!carecenter) throw new Error(`Care Center ID ${id} not found.`);

    const oldMobile1 = carecenter.incharge1_mobile || carecenter.mobile_number;
    const oldMobile2 = carecenter.incharge2_mobile;

    const updatePayload = { ...data };
    const cleanStatus = data.status
      ? data.status.toLowerCase() === "inactive"
        ? "inactive"
        : "active"
      : carecenter.status;
    updatePayload.status = cleanStatus;

    if (data.carecenter_name && data.carecenter_name.trim() !== carecenter.carecenter_name) {
      const cleanName = data.carecenter_name.trim();
      const existing = await careCenterRepository.findByName(cleanName);
      if (existing) throw new Error(`Care Center '${cleanName}' already exists.`);
      updatePayload.carecenter_name = cleanName;
    }

    if (updatePayload.address) updatePayload.address = updatePayload.address.trim();
    if (updatePayload.internal_notes !== undefined) {
      updatePayload.internal_notes = updatePayload.internal_notes?.trim() || null;
    }

    const transaction = await sequelize.transaction();

    try {
      // Handle Incharge 1 Sync
      const newMobile1 = data.incharge1_mobile
        ? data.incharge1_mobile.replace(/\s+/g, "").trim()
        : oldMobile1;
      const newName1 = data.incharge1_name?.trim() || carecenter.incharge1_name || carecenter.carecenter_name;
      const centerTitle = updatePayload.carecenter_name || carecenter.carecenter_name;

      if (newMobile1 !== oldMobile1) {
        const dup = await userRepository.findByMobile(newMobile1);
        if (dup) throw new Error(`Incharge 1 mobile '${newMobile1}' is already registered.`);
      }

      updatePayload.incharge1_mobile = newMobile1;
      updatePayload.mobile_number = newMobile1;
      updatePayload.incharge1_name = newName1;

      const admin1Update = {
        name: `${newName1} (${centerTitle})`,
        mobile_number: newMobile1,
        email: `care1_${newMobile1}@carecenter.odcom.local`,
        role: "care_center",
        entity_id: carecenter.carecenter_id,
        status: cleanStatus === "active",
      };

      if (data.incharge1_password && data.incharge1_password.trim()) {
        updatePayload.incharge1_password = data.incharge1_password.trim();
        updatePayload.password = data.incharge1_password.trim();
        admin1Update.password_hash = await bcrypt.hash(data.incharge1_password.trim(), 10);
      }

      if (oldMobile1) {
        await userRepository.updateByMobile(oldMobile1, admin1Update, { transaction });
      }

      // Handle Incharge 2 Sync (Create, Update, or Remove)
      const newMobile2 =
        data.incharge2_mobile !== undefined
          ? data.incharge2_mobile?.replace(/\s+/g, "").trim() || null
          : oldMobile2;
      const newName2 =
        data.incharge2_name !== undefined
          ? data.incharge2_name?.trim() || null
          : carecenter.incharge2_name;

      updatePayload.incharge2_mobile = newMobile2;
      updatePayload.incharge2_name = newName2;

      if (oldMobile2 && !newMobile2) {
        // Incharge 2 removed
        await userRepository.deleteByMobile(oldMobile2, { transaction });
        updatePayload.incharge2_password = null;
      } else if (!oldMobile2 && newMobile2) {
        // Incharge 2 newly added
        if (!data.incharge2_password?.trim()) {
          throw new Error("Incharge 2 Password is required when adding Incharge 2.");
        }
        const dup2 = await userRepository.findByMobile(newMobile2);
        if (dup2) throw new Error(`Incharge 2 mobile '${newMobile2}' is already registered.`);

        const pass2 = data.incharge2_password.trim();
        updatePayload.incharge2_password = pass2;

        await userRepository.create(
          {
            name: `${newName2 || "Incharge 2"} (${centerTitle})`,
            email: `care2_${newMobile2}@carecenter.odcom.local`,
            mobile_number: newMobile2,
            password_hash: await bcrypt.hash(pass2, 10),
            role: "care_center",
            entity_id: carecenter.carecenter_id,
            status: cleanStatus === "active",
          },
          { transaction }
        );
      } else if (oldMobile2 && newMobile2) {
        // Incharge 2 updated
        if (newMobile2 !== oldMobile2) {
          const dup2 = await userRepository.findByMobile(newMobile2);
          if (dup2) throw new Error(`Incharge 2 mobile '${newMobile2}' is already registered.`);
        }
        const admin2Update = {
          name: `${newName2 || "Incharge 2"} (${centerTitle})`,
          mobile_number: newMobile2,
          email: `care2_${newMobile2}@carecenter.odcom.local`,
          role: "care_center",
          entity_id: carecenter.carecenter_id,
          status: cleanStatus === "active",
        };
        if (data.incharge2_password && data.incharge2_password.trim()) {
          updatePayload.incharge2_password = data.incharge2_password.trim();
          admin2Update.password_hash = await bcrypt.hash(data.incharge2_password.trim(), 10);
        }
        await userRepository.updateByMobile(oldMobile2, admin2Update, { transaction });
      }

      await careCenterRepository.update(id, updatePayload, { transaction });
      await transaction.commit();

      return await careCenterRepository.findById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteCareCenter(id) {
    const carecenter = await careCenterRepository.findById(id);
    if (!carecenter) throw new Error(`Care Center ID ${id} not found.`);

    const transaction = await sequelize.transaction();
    try {
      await careCenterRepository.delete(id, { transaction });
      if (carecenter.incharge1_mobile) {
        await userRepository.deleteByMobile(carecenter.incharge1_mobile, { transaction });
      } else if (carecenter.mobile_number) {
        await userRepository.deleteByMobile(carecenter.mobile_number, { transaction });
      }
      if (carecenter.incharge2_mobile) {
        await userRepository.deleteByMobile(carecenter.incharge2_mobile, { transaction });
      }

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export default new CareCenterService();