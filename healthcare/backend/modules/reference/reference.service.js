


// import bcrypt from "bcrypt";
// import sequelize from "../../config/db.js";
// import referenceRepository from "./reference.repository.js";
// import userRepository from "../admin/admin.repository.js";

// class ReferenceService {
//   async createReference(data) {
//     const {
//       doctor_name,
//       specialist,
//       mobile_number,
//       alternative_number,
//       hospital_name,
//       password,
//       status,
//     } = data;

//     // 1. Validation checks
//     if (!doctor_name?.trim()) throw new Error("Doctor name is required.");
//     if (!specialist?.trim()) throw new Error("Specialist is required.");
//     if (!mobile_number?.trim()) throw new Error("Mobile number is required.");
//     if (!hospital_name?.trim()) throw new Error("Hospital name is required.");
//     if (!password || !password.trim()) throw new Error("Password is required.");

//     // Format & sanitize values
//     const cleanDoctorName = doctor_name.trim();
//     const cleanMobile = mobile_number.replace(/\s+/g, "").trim();
//     const cleanAltMobile = alternative_number
//       ? alternative_number.replace(/\s+/g, "").trim()
//       : null;
//     const plainPassword = password.trim();
//     const cleanStatus = status?.toLowerCase() === "inactive" ? "inactive" : "active";

//     // 2. Uniqueness Checks
//     const existingDoctor = await referenceRepository.findByDoctorName(cleanDoctorName);
//     if (existingDoctor) {
//       throw new Error(`Doctor '${cleanDoctorName}' already exists.`);
//     }

//     const existingUser = await userRepository.findByMobile(cleanMobile);
//     if (existingUser) {
//       throw new Error(`Mobile number '${cleanMobile}' is already registered as a user.`);
//     }

//     // 3. Database Transaction
//     const transaction = await sequelize.transaction();

//     try {
//       const password_hash = await bcrypt.hash(plainPassword, 10);

//       // Deterministic placeholder prevents "email: email must be unique" collisions
//       const dummyEmail = `doc_${cleanMobile}@reference.odcom.local`;

//       // Create Admin / User record
//       const user = await userRepository.create(
//         {
//           name: cleanDoctorName,
//           email: dummyEmail,
//           mobile_number: cleanMobile,
//           password_hash,
//           role: "user",
//           status: cleanStatus === "active",
//         },
//         { transaction }
//       );

//       // Create Reference record
//       const reference = await referenceRepository.create(
//         {
//           doctor_name: cleanDoctorName,
//           specialist: specialist.trim(),
//           mobile_number: cleanMobile,
//           alternative_number: cleanAltMobile,
//           hospital_name: hospital_name.trim(),
//           password: plainPassword,
//           status: cleanStatus,
//         },
//         { transaction }
//       );

//       await transaction.commit();

//       return {
//         ...(reference.toJSON ? reference.toJSON() : reference),
//         user_id: user.user_id,
//       };
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }

//   async getAllReferences() {
//     return await referenceRepository.findAll();
//   }

//   async getReferenceById(id) {
//     const reference = await referenceRepository.findById(id);
//     if (!reference) {
//       throw new Error(`Reference ID ${id} not found.`);
//     }
//     return reference;
//   }

//   async updateReference(id, data) {
//     const reference = await this.getReferenceById(id);
//     const oldMobile = reference.mobile_number;

//     const updatePayload = { ...data };
//     const adminUpdatePayload = {};

//     // 1. Doctor Name Check
//     if (data.doctor_name && data.doctor_name.trim() !== reference.doctor_name) {
//       const cleanDoctorName = data.doctor_name.trim();
//       const existing = await referenceRepository.findByDoctorName(cleanDoctorName);

//       if (existing) {
//         throw new Error(`Doctor '${cleanDoctorName}' already exists.`);
//       }

//       updatePayload.doctor_name = cleanDoctorName;
//       adminUpdatePayload.name = cleanDoctorName;
//     }

//     // 2. Mobile Number Check
//     if (data.mobile_number) {
//       const cleanMobile = data.mobile_number.replace(/\s+/g, "").trim();
//       if (cleanMobile !== reference.mobile_number) {
//         const existingUser = await userRepository.findByMobile(cleanMobile);
//         if (existingUser) {
//           throw new Error(`Mobile number '${cleanMobile}' is already registered.`);
//         }
//         updatePayload.mobile_number = cleanMobile;
//         adminUpdatePayload.mobile_number = cleanMobile;
//         adminUpdatePayload.email = `doc_${cleanMobile}@reference.odcom.local`;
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

//     // 5. Clean additional fields
//     if (updatePayload.specialist) {
//       updatePayload.specialist = updatePayload.specialist.trim();
//     }
//     if (updatePayload.hospital_name) {
//       updatePayload.hospital_name = updatePayload.hospital_name.trim();
//     }
//     if (updatePayload.alternative_number !== undefined) {
//       updatePayload.alternative_number = updatePayload.alternative_number
//         ? updatePayload.alternative_number.replace(/\s+/g, "").trim()
//         : null;
//     }

//     // 6. Execute atomic synchronization
//     const transaction = await sequelize.transaction();

//     try {
//       await referenceRepository.update(id, updatePayload, { transaction });

//       if (Object.keys(adminUpdatePayload).length > 0) {
//         await userRepository.updateByMobile(oldMobile, adminUpdatePayload, { transaction });
//       }

//       await transaction.commit();

//       return await referenceRepository.findById(id);
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }

//   async deleteReference(id) {
//     const reference = await this.getReferenceById(id);

//     const transaction = await sequelize.transaction();

//     try {
//       await referenceRepository.delete(id, { transaction });
//       await userRepository.deleteByMobile(reference.mobile_number, { transaction });

//       await transaction.commit();
//       return true;
//     } catch (error) {
//       await transaction.rollback();
//       throw error;
//     }
//   }
// }

// export default new ReferenceService();




import bcrypt from "bcrypt";
import sequelize from "../../config/db.js";
import referenceRepository from "./reference.repository.js";
import userRepository from "../admin/admin.repository.js";

class ReferenceService {
  async createReference(data) {
    const {
      doctor_name,
      specialist,
      mobile_number,
      alternative_number,
      hospital_name,
      password,
      internal_notes,
      status,
    } = data;

    if (!doctor_name?.trim()) throw new Error("Doctor name is required.");
    if (!specialist?.trim()) throw new Error("Specialist is required.");
    if (!mobile_number?.trim()) throw new Error("Mobile number is required.");
    if (!hospital_name?.trim()) throw new Error("Hospital name is required.");
    if (!password || !password.trim()) throw new Error("Password is required.");

    const cleanDoctorName = doctor_name.trim();
    const cleanMobile = mobile_number.replace(/\s+/g, "").trim();
    const cleanAltMobile = alternative_number
      ? alternative_number.replace(/\s+/g, "").trim()
      : null;
    const plainPassword = password.trim();
    const cleanStatus = status?.toLowerCase() === "inactive" ? "inactive" : "active";

    const existingDoctor = await referenceRepository.findByDoctorName(cleanDoctorName);
    if (existingDoctor) {
      throw new Error(`Doctor '${cleanDoctorName}' already exists.`);
    }

    const existingUser = await userRepository.findByMobile(cleanMobile);
    if (existingUser) {
      throw new Error(`Mobile number '${cleanMobile}' is already registered as a user.`);
    }

    const transaction = await sequelize.transaction();

    try {
      const reference = await referenceRepository.create(
        {
          doctor_name: cleanDoctorName,
          specialist: specialist.trim(),
          mobile_number: cleanMobile,
          alternative_number: cleanAltMobile,
          hospital_name: hospital_name.trim(),
          password: plainPassword,
          internal_notes: internal_notes?.trim() || null,
          status: cleanStatus,
        },
        { transaction }
      );

      const password_hash = await bcrypt.hash(plainPassword, 10);
      const dummyEmail = `doc_${cleanMobile}@reference.odcom.local`;

      const user = await userRepository.create(
        {
          name: cleanDoctorName,
          email: dummyEmail,
          mobile_number: cleanMobile,
          password_hash,
          role: "referral",
          entity_id: reference.reference_id,
          status: cleanStatus === "active",
        },
        { transaction }
      );

      await transaction.commit();

      return {
        ...(reference.toJSON ? reference.toJSON() : reference),
        user_id: user.user_id,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAllReferences(reqUser = null) {
    const refs = await referenceRepository.findAll();
    if (reqUser && reqUser.role !== "admin") {
      return refs.map((r) => {
        const json = r.toJSON ? r.toJSON() : { ...r };
        delete json.internal_notes;
        delete json.password;
        return json;
      });
    }
    return refs;
  }

  async getReferenceById(id, reqUser = null) {
    const reference = await referenceRepository.findById(id);
    if (!reference) {
      throw new Error(`Reference ID ${id} not found.`);
    }
    if (reqUser && reqUser.role !== "admin") {
      const json = reference.toJSON ? reference.toJSON() : { ...reference };
      delete json.internal_notes;
      delete json.password;
      return json;
    }
    return reference;
  }

  async updateReference(id, data) {
    const reference = await referenceRepository.findById(id);
    if (!reference) throw new Error(`Reference ID ${id} not found.`);

    const oldMobile = reference.mobile_number;
    const updatePayload = { ...data };
    const adminUpdatePayload = {
      role: "referral",
      entity_id: reference.reference_id,
    };

    if (data.doctor_name && data.doctor_name.trim() !== reference.doctor_name) {
      const cleanDoctorName = data.doctor_name.trim();
      const existing = await referenceRepository.findByDoctorName(cleanDoctorName);
      if (existing) {
        throw new Error(`Doctor '${cleanDoctorName}' already exists.`);
      }
      updatePayload.doctor_name = cleanDoctorName;
      adminUpdatePayload.name = cleanDoctorName;
    }

    if (data.mobile_number) {
      const cleanMobile = data.mobile_number.replace(/\s+/g, "").trim();
      if (cleanMobile !== reference.mobile_number) {
        const existingUser = await userRepository.findByMobile(cleanMobile);
        if (existingUser) {
          throw new Error(`Mobile number '${cleanMobile}' is already registered.`);
        }
        updatePayload.mobile_number = cleanMobile;
        adminUpdatePayload.mobile_number = cleanMobile;
        adminUpdatePayload.email = `doc_${cleanMobile}@reference.odcom.local`;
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

    if (updatePayload.specialist) updatePayload.specialist = updatePayload.specialist.trim();
    if (updatePayload.hospital_name) updatePayload.hospital_name = updatePayload.hospital_name.trim();
    if (updatePayload.internal_notes !== undefined) {
      updatePayload.internal_notes = updatePayload.internal_notes?.trim() || null;
    }
    if (updatePayload.alternative_number !== undefined) {
      updatePayload.alternative_number = updatePayload.alternative_number
        ? updatePayload.alternative_number.replace(/\s+/g, "").trim()
        : null;
    }

    const transaction = await sequelize.transaction();

    try {
      await referenceRepository.update(id, updatePayload, { transaction });
      await userRepository.updateByMobile(oldMobile, adminUpdatePayload, { transaction });

      await transaction.commit();
      return await referenceRepository.findById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteReference(id) {
    const reference = await referenceRepository.findById(id);
    if (!reference) throw new Error(`Reference ID ${id} not found.`);

    const transaction = await sequelize.transaction();

    try {
      await referenceRepository.delete(id, { transaction });
      await userRepository.deleteByMobile(reference.mobile_number, { transaction });

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export default new ReferenceService();