
// import Rental from "./master.model.js";
// import Device from "../device/device.model.js";
// import CareCenter from "../carecenter/carecenter.model.js";
// import { Op } from "sequelize";

// class RentalRepository {
//   async create(data, options = {}) {
//     return await Rental.create(data, options);
//   }

//   async findAll(filters = {}) {
//     const { search, deal_type, unit_type, mode_type, care_center_id, device_id, status } = filters;
//     const where = {};

//     if (deal_type && deal_type !== "All") where.deal_type = deal_type;
//     if (unit_type && unit_type !== "All") where.unit_type = unit_type;
//     if (mode_type && mode_type !== "All") where.mode_type = mode_type;
//     if (status && status !== "All") where.status = status;
//     if (care_center_id && care_center_id !== "All") where.care_center_id = care_center_id;
//     if (device_id && device_id !== "All") where.device_id = device_id;

//     if (search && String(search).trim()) {
//       const term = `%${String(search).trim()}%`;
//       where[Op.or] = [
//         { patient_name: { [Op.like]: term } },
//         { mob_no: { [Op.like]: term } },
//         { alternative_mob_no: { [Op.like]: term } },
//         { patient_mob_no: { [Op.like]: term } },
//         { patient_alternative_mob_no: { [Op.like]: term } },
//         { care_poc_name: { [Op.like]: term } },
//         { care_referal: { [Op.like]: term } },
//         { notes: { [Op.like]: term } },
//         { "$device.device_name$": { [Op.like]: term } },
//         { "$careCenter.carecenter_name$": { [Op.like]: term } },
//       ];
//     }

//     return await Rental.findAll({
//       where,
//       include: [
//         { model: Device, as: "device", attributes: ["device_id", "device_name", "status"], required: false },
//         { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"], required: false },
//       ],
//       order: [["rental_id", "DESC"]],
//     });
//   }

//   // Fetch all records including soft-deleted ones (with optional filtering)
//   async findAllWithDeleted(filters = {}) {
//     const { search, status } = filters;
//     const where = {};
//     if (status && status !== "All") where.status = status;

//     if (search && String(search).trim()) {
//       const term = `%${String(search).trim()}%`;
//       where[Op.or] = [
//         { patient_name: { [Op.like]: term } },
//         { mob_no: { [Op.like]: term } },
//         { patient_mob_no: { [Op.like]: term } },
//       ];
//     }

//     return await Rental.findAll({
//       where,
//       paranoid: false, // Includes soft-deleted records!
//       include: [
//         { model: Device, as: "device", attributes: ["device_id", "device_name", "status"], required: false },
//         { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"], required: false },
//       ],
//       order: [["rental_id", "DESC"]],
//     });
//   }

//   async findById(id) {
//     return await Rental.findByPk(id, {
//       include: [
//         { model: Device, as: "device", attributes: ["device_id", "device_name", "status"] },
//         { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"] },
//       ],
//     });
//   }

//   async findByIdWithDeleted(id) {
//     return await Rental.findByPk(id, {
//       paranoid: false,
//       include: [
//         { model: Device, as: "device", attributes: ["device_id", "device_name", "status"] },
//         { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"] },
//       ],
//     });
//   }

//   async update(id, data, options = {}) {
//     const rental = await Rental.findByPk(id);
//     if (!rental) return null;
//     return await rental.update(data, options);
//   }

//   async delete(id, options = {}) {
//     const rental = await Rental.findByPk(id);
//     if (!rental) return false;
//     await rental.destroy(options);
//     return true;
//   }

//   async restore(id, options = {}) {
//     const rental = await Rental.findByPk(id, { paranoid: false });
//     if (!rental) return false;
//     await rental.restore(options);
//     return true;
//   }
// }

// export default new RentalRepository();




import Rental from "./master.model.js";
import Device from "../device/device.model.js";
import CareCenter from "../carecenter/carecenter.model.js";
import Reference from "../reference/reference.model.js";
import { Op } from "sequelize";

class RentalRepository {
  async create(data, options = {}) {
    return await Rental.create(data, options);
  }

  async findAll(filters = {}, reqUser = null) {
    const {
      search,
      deal_type,
      unit_type,
      mode_type,
      care_center_id,
      device_id,
      status,
      approval_status,
    } = filters;

    const where = {};

    // Role-based adjacent data restriction
    if (reqUser?.role === "care_center") {
      if (!reqUser.entity_id) return [];
      where.care_center_id = reqUser.entity_id;
      where.approval_status = "APPROVED"; // Care Centers only see approved final requisitions
    } else if (reqUser?.role === "referral") {
      if (!reqUser.entity_id) return [];
      const refDoc = await Reference.findByPk(reqUser.entity_id);
      if (!refDoc) return [];
      where.care_referal = refDoc.doctor_name;
      where.approval_status = "APPROVED"; // Referrals only see approved final requisitions
    } else {
      // Admin & Delivery Express can filter by approval_status (e.g., PENDING / APPROVED)
      if (approval_status && approval_status !== "All") {
        where.approval_status = approval_status;
      }
      if (care_center_id && care_center_id !== "All") {
        where.care_center_id = care_center_id;
      }
    }

    if (deal_type && deal_type !== "All") where.deal_type = deal_type;
    if (unit_type && unit_type !== "All") where.unit_type = unit_type;
    if (mode_type && mode_type !== "All") where.mode_type = mode_type;
    if (status && status !== "All") where.status = status;
    if (device_id && device_id !== "All") where.device_id = device_id;

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { patient_name: { [Op.like]: term } },
        { mob_no: { [Op.like]: term } },
        { alternative_mob_no: { [Op.like]: term } },
        { patient_mob_no: { [Op.like]: term } },
        { patient_alternative_mob_no: { [Op.like]: term } },
        { care_poc_name: { [Op.like]: term } },
        { care_referal: { [Op.like]: term } },
        { notes: { [Op.like]: term } },
        { "$device.device_name$": { [Op.like]: term } },
        { "$careCenter.carecenter_name$": { [Op.like]: term } },
      ];
    }

    const rows = await Rental.findAll({
      where,
      include: [
        { model: Device, as: "device", attributes: ["device_id", "device_name", "status"], required: false },
        { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"], required: false },
      ],
      order: [["rental_id", "DESC"]],
    });

    // Mask internal_notes for Care Center & Referral users
    if (reqUser && ["care_center", "referral"].includes(reqUser.role)) {
      return rows.map((r) => {
        const json = r.toJSON ? r.toJSON() : { ...r };
        delete json.internal_notes;
        return json;
      });
    }

    return rows;
  }

  async findAllWithDeleted(filters = {}) {
    const { search, status } = filters;
    const where = {};
    if (status && status !== "All") where.status = status;

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      where[Op.or] = [
        { patient_name: { [Op.like]: term } },
        { mob_no: { [Op.like]: term } },
        { patient_mob_no: { [Op.like]: term } },
      ];
    }

    return await Rental.findAll({
      where,
      paranoid: false,
      include: [
        { model: Device, as: "device", attributes: ["device_id", "device_name", "status"], required: false },
        { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"], required: false },
      ],
      order: [["rental_id", "DESC"]],
    });
  }

  async findById(id, reqUser = null) {
    const rental = await Rental.findByPk(id, {
      include: [
        { model: Device, as: "device", attributes: ["device_id", "device_name", "status"] },
        { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"] },
      ],
    });

    if (!rental) return null;

    if (reqUser?.role === "care_center" && rental.care_center_id !== reqUser.entity_id) {
      throw new Error("Access denied: This requisition does not belong to your Care Center.");
    }

    if (reqUser?.role === "referral") {
      const refDoc = await Reference.findByPk(reqUser.entity_id);
      if (!refDoc || rental.care_referal !== refDoc.doctor_name) {
        throw new Error("Access denied: This requisition is not linked to your referral.");
      }
    }

    if (reqUser && ["care_center", "referral"].includes(reqUser.role)) {
      const json = rental.toJSON ? rental.toJSON() : { ...rental };
      delete json.internal_notes;
      return json;
    }

    return rental;
  }

  async findByIdWithDeleted(id) {
    return await Rental.findByPk(id, {
      paranoid: false,
      include: [
        { model: Device, as: "device", attributes: ["device_id", "device_name", "status"] },
        { model: CareCenter, as: "careCenter", attributes: ["carecenter_id", "carecenter_name", "address"] },
      ],
    });
  }

  async update(id, data, options = {}) {
    const rental = await Rental.findByPk(id);
    if (!rental) return null;
    return await rental.update(data, options);
  }

  async delete(id, options = {}) {
    const rental = await Rental.findByPk(id);
    if (!rental) return false;
    await rental.destroy(options);
    return true;
  }

  async restore(id, options = {}) {
    const rental = await Rental.findByPk(id, { paranoid: false });
    if (!rental) return false;
    await rental.restore(options);
    return true;
  }
}

export default new RentalRepository();