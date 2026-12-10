// import rentalRepository from "./master.repository.js";
// import activityService from "../activityLog/activityLog.service.js";

// function calculateStatus(data) {
//   if (data.recall_date) return "Closed";
//   if (data.login_out_date) return "Inactive";
//   if (data.login_date) return "Active";
//   return "Active";
// }

// class RentalService {
//   async createRental(data, reqUser = null, options = {}) {
//     data.status = calculateStatus(data);
//     const rental = await rentalRepository.create(data, options);

//     await activityService.logActivity(
//       {
//         action: "CREATE",
//         module: "Rental",
//         description: `New rental requisition created for patient ${rental.patient_name || "Unknown"}`,
//         actor_name: reqUser?.name || "System Admin",
//         actor_role: reqUser?.role || "admin",
//         metadata: { rental_id: rental.rental_id },
//       },
//       options
//     );

//     return rental;
//   }

//   async getAllRentals(filters) {
//     return await rentalRepository.findAll(filters);
//   }

//   async getAllRentalsWithDeleted(filters) {
//     return await rentalRepository.findAllWithDeleted(filters);
//   }

//   async getRentalById(id) {
//     const rental = await rentalRepository.findById(id);
//     if (!rental) {
//       throw new Error("Rental record not found.");
//     }
//     return rental;
//   }

//   async updateRental(id, data, reqUser = null, options = {}) {
//     data.status = calculateStatus(data);
//     const rental = await rentalRepository.update(id, data, options);

//     if (!rental) {
//       throw new Error("Rental record not found.");
//     }

//     await activityService.logActivity(
//       {
//         action: "UPDATE",
//         module: "Rental",
//         description: `Updated rental requisition details for patient ${rental.patient_name || "Unknown"}`,
//         actor_name: reqUser?.name || "System Admin",
//         actor_role: reqUser?.role || "admin",
//         metadata: { rental_id: rental.rental_id },
//       },
//       options
//     );

//     return rental;
//   }

//   async deleteRental(id, reqUser = null, options = {}) {
//     const rental = await rentalRepository.findById(id);
//     const deleted = await rentalRepository.delete(id, options);

//     if (!deleted) {
//       throw new Error("Rental record not found.");
//     }

//     await activityService.logActivity(
//       {
//         action: "DELETE",
//         module: "Rental",
//         description: `Temporarily deleted rental record ID ${id} (${rental?.patient_name || ""})`,
//         actor_name: reqUser?.name || "System Admin",
//         actor_role: reqUser?.role || "admin",
//         metadata: { rental_id: id },
//       },
//       options
//     );

//     return true;
//   }

//   async restoreRental(id, reqUser = null, options = {}) {
//     const rental = await rentalRepository.findByIdWithDeleted(id);
//     const restored = await rentalRepository.restore(id, options);

//     if (!restored) {
//       throw new Error("Rental record not found or not deleted.");
//     }

//     await activityService.logActivity(
//       {
//         action: "RESTORE",
//         module: "Rental",
//         description: `Restored rental record ID ${id} (${rental?.patient_name || ""})`,
//         actor_name: reqUser?.name || "System Admin",
//         actor_role: reqUser?.role || "admin",
//         metadata: { rental_id: id },
//       },
//       options
//     );

//     return true;
//   }
// }

// export default new RentalService();



import sequelize from "../../config/db.js";
import rentalRepository from "./master.repository.js";
import RequisitionRequest from "./requisitionRequest.model.js";
import RequisitionComment from "./requisitionComment.model.js";
import Notification from "./notification.model.js";
import CareCenter from "../carecenter/carecenter.model.js";
import activityService from "../activityLog/activityLog.service.js";

const DATE_FIELDS = new Set([
  "record_date",
  "login_date",
  "notify_date",
  "login_out_date",
  "recall_date",
]);

const FIELD_LABELS = {
  device_id: "Equipment / Device",
  accessory_id: "Accessories",
  serial_no: "Serial Number",
  record_date: "Record Date",
  login_date: "Login Date",
  notify_date: "Notify Date",
  login_out_date: "Logout Date",
  recall_date: "Recall Date",
  deal_type: "Deal Type",
  unit_type: "Unit Type",
  mode_type: "Mode Type",
  billing_type: "Billing Type",
  rental_charge: "Rental Charge",
  deposit_advance: "Deposit / Advance",
  installation_charge: "Installation Charge",
  care_center_id: "Care Center",
  mob_no: "Care Center Mobile",
  alternative_mob_no: "Care Center Alt Mobile",
  care_address: "Care Center Address",
  care_bed_no: "Bed Number",
  care_poc_name: "POC Name",
  care_referal: "Referral Doctor",
  patient_name: "Patient Name",
  patient_age: "Patient Age",
  patient_mob_no: "Patient Mobile",
  patient_alternative_mob_no: "Patient Alt Mobile",
  patient_attendant_name: "Attendant Name",
  patient_delivery_address: "Delivery Address",
  notes: "Transaction Notes",
  internal_notes: "Internal Notes",
  highlight_color: "Highlight Color",
};

function calculateStatus(data) {
  if (data.recall_date) return "Closed";
  if (data.login_out_date) return "Inactive";
  if (data.login_date) return "Active";
  return "Active";
}

function normalizeVal(val) {
  if (val === undefined || val === null || val === "") return null;
  if (Array.isArray(val)) return JSON.stringify(val);
  return String(val).trim();
}

function computeFieldDiffs(oldRecord, newData) {
  const diffs = [];
  for (const [key, boxLabel] of Object.entries(FIELD_LABELS)) {
    if (!(key in newData)) continue;
    const oldNorm = normalizeVal(oldRecord[key]);
    const newNorm = normalizeVal(newData[key]);

    if (oldNorm !== newNorm) {
      diffs.push({
        field: key,
        box_name: boxLabel,
        is_date: DATE_FIELDS.has(key),
        old_value: oldNorm ?? "Empty",
        new_value: newNorm ?? "Empty",
      });
    }
  }
  return diffs;
}

class RentalService {
  async getCareCenterName(careCenterId) {
    if (!careCenterId) return "Direct / Other";
    const cc = await CareCenter.findByPk(careCenterId);
    return cc ? cc.carecenter_name : "Direct / Other";
  }

  // 1. CREATE REQUISITION (Admin -> APPROVED | Delivery Express -> PENDING Deemed Request)
  async createRental(data, reqUser = null) {
    const isDeliveryExpress = reqUser?.role === "delivery_express";
    data.status = calculateStatus(data);
    data.approval_status = isDeliveryExpress ? "PENDING" : "APPROVED";
    data.created_by_id = reqUser?.user_id || null;
    data.created_by_name = reqUser?.name || "System Admin";

    const transaction = await sequelize.transaction();
    try {
      const rental = await rentalRepository.create(data, { transaction });
      const careCenterName = await this.getCareCenterName(rental.care_center_id);

      // Record initial entry in History Trail
      await RequisitionRequest.create(
        {
          rental_id: rental.rental_id,
          action_type: "CREATE",
          proposed_data: data,
          changes_diff: [
            {
              field: "create",
              box_name: "New Requisition",
              is_date: false,
              old_value: "-",
              new_value: `Created for ${rental.patient_name}`,
            },
          ],
          status: isDeliveryExpress ? "PENDING" : "APPROVED",
          requested_by_id: reqUser?.user_id || null,
          requested_by_name: reqUser?.name || "System Admin",
          requested_by_role: reqUser?.role || "admin",
          reviewed_by_name: isDeliveryExpress ? null : reqUser?.name || "System Admin",
          reviewed_at: isDeliveryExpress ? null : new Date(),
        },
        { transaction }
      );

      // Activity Log
      await activityService.logActivity(
        {
          action: isDeliveryExpress ? "DEEMED REQUEST (NEW)" : "NEW REQUISITION",
          module: "Rental",
          description: isDeliveryExpress
            ? `Req #${rental.rental_id}, created as Deemed Request by ${reqUser?.name} (Awaiting Admin Approval)`
            : `Req #${rental.rental_id}, new requisition created for patient ${rental.patient_name}`,
          actor_name: reqUser?.name || "System Admin",
          actor_role: reqUser?.role || "admin",
          metadata: {
            rental_id: rental.rental_id,
            care_center: careCenterName,
            comment: data.notes || "-",
          },
        },
        { transaction }
      );

      await transaction.commit();
      return rental;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAllRentals(filters, reqUser = null) {
    return await rentalRepository.findAll(filters, reqUser);
  }

  async getAllRentalsWithDeleted(filters) {
    return await rentalRepository.findAllWithDeleted(filters);
  }

  async getRentalById(id, reqUser = null) {
    const rental = await rentalRepository.findById(id, reqUser);
    if (!rental) {
      throw new Error("Rental record not found.");
    }
    return rental;
  }

  // 2. UPDATE REQUISITION (Admin -> Direct Update | Delivery Express -> Deemed Modification Queue)
  async updateRental(id, data, reqUser = null) {
    const existingRental = await rentalRepository.findById(id);
    if (!existingRental) {
      throw new Error("Rental record not found.");
    }

    const oldPlain = existingRental.toJSON ? existingRental.toJSON() : existingRental;
    data.status = calculateStatus(data);

    const diffs = computeFieldDiffs(oldPlain, data);
    if (diffs.length === 0) {
      return existingRental; // Nothing changed
    }

    const isDeliveryExpress = reqUser?.role === "delivery_express";
    const careCenterName = await this.getCareCenterName(
      data.care_center_id || oldPlain.care_center_id
    );

    const transaction = await sequelize.transaction();
    try {
      // Save in History Trail (Chain of Requests)
      const historyEntry = await RequisitionRequest.create(
        {
          rental_id: existingRental.rental_id,
          action_type: "UPDATE",
          proposed_data: data,
          changes_diff: diffs,
          status: isDeliveryExpress ? "PENDING" : "APPROVED",
          requested_by_id: reqUser?.user_id || null,
          requested_by_name: reqUser?.name || "System Admin",
          requested_by_role: reqUser?.role || "admin",
          reviewed_by_name: isDeliveryExpress ? null : reqUser?.name || "System Admin",
          reviewed_at: isDeliveryExpress ? null : new Date(),
        },
        { transaction }
      );

      // Write exact client-formatted Activity Logs for every modified box
      for (const diff of diffs) {
        const logDescription = diff.is_date
          ? `Req #${existingRental.rental_id}, got modified with "${diff.box_name}" to "${diff.new_value}"`
          : `Req #${existingRental.rental_id}, got modified or updated with "${diff.box_name}"`;

        await activityService.logActivity(
          {
            action: isDeliveryExpress ? "DEEMED UPDATE" : "UPDATED",
            module: "Rental",
            description: logDescription,
            actor_name: reqUser?.name || "System Admin",
            actor_role: reqUser?.role || "admin",
            metadata: {
              rental_id: existingRental.rental_id,
              request_id: historyEntry.request_id,
              care_center: careCenterName,
              comment: data.notes || "-",
              diff,
            },
          },
          { transaction }
        );
      }

      // If Delivery Express, do NOT overwrite main table yet (wait for Admin approval)
      if (isDeliveryExpress) {
        await transaction.commit();
        return {
          ...oldPlain,
          _deemed_pending: true,
          pending_request_id: historyEntry.request_id,
        };
      }

      // If Admin, apply immediately to main rental_master table
      const updated = await rentalRepository.update(id, data, { transaction });
      await transaction.commit();
      return updated;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // 3. ADMIN APPROVAL / REJECTION OF DEEMED REQUESTS
  async getPendingRequests() {
    return await RequisitionRequest.findAll({
      where: { status: "PENDING" },
      order: [["request_id", "DESC"]],
    });
  }

  async getHistoryTrail(rentalId) {
    return await RequisitionRequest.findAll({
      where: { rental_id: rentalId },
      order: [["request_id", "DESC"]],
    });
  }

  async reviewDeemedRequest(requestId, decision, reqUser) {
    if (reqUser?.role !== "admin") {
      throw new Error("Only Admin can approve or reject deemed requests.");
    }

    const reqEntry = await RequisitionRequest.findByPk(requestId);
    if (!reqEntry) throw new Error("Request not found.");
    if (reqEntry.status !== "PENDING") {
      throw new Error(`This request is already ${reqEntry.status}.`);
    }

    const rental = await rentalRepository.findById(reqEntry.rental_id);
    if (!rental) throw new Error("Associated requisition not found.");

    const careCenterName = await this.getCareCenterName(rental.care_center_id);
    const transaction = await sequelize.transaction();

    try {
      if (decision === "APPROVED") {
        if (reqEntry.action_type === "CREATE") {
          await rentalRepository.update(
            rental.rental_id,
            { approval_status: "APPROVED" },
            { transaction }
          );
        } else if (reqEntry.action_type === "UPDATE") {
          const mergedPayload = {
            ...reqEntry.proposed_data,
            approval_status: "APPROVED",
          };
          mergedPayload.status = calculateStatus(mergedPayload);
          await rentalRepository.update(rental.rental_id, mergedPayload, { transaction });
        }
      } else if (decision === "REJECTED" && reqEntry.action_type === "CREATE") {
        await rentalRepository.update(
          rental.rental_id,
          { approval_status: "REJECTED" },
          { transaction }
        );
      }

      await reqEntry.update(
        {
          status: decision,
          reviewed_by_name: reqUser.name || "Admin",
          reviewed_at: new Date(),
        },
        { transaction }
      );

      await activityService.logActivity(
        {
          action: decision === "APPROVED" ? "APPROVED" : "REJECTED",
          module: "Rental",
          description: `Req #${rental.rental_id}, Deemed Request #${requestId} (${reqEntry.action_type}) ${decision} by Admin ${reqUser.name}`,
          actor_name: reqUser.name || "Admin",
          actor_role: "admin",
          metadata: {
            rental_id: rental.rental_id,
            request_id: requestId,
            care_center: careCenterName,
            comment: "-",
            changes_diff: reqEntry.changes_diff,
          },
        },
        { transaction }
      );

      await transaction.commit();
      return await rentalRepository.findById(rental.rental_id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // 4. UPDATE ROW HIGHLIGHT COLOR (Quick Visual Identification)
  async updateHighlightColor(id, highlightColor) {
    const rental = await rentalRepository.findById(id);
    if (!rental) throw new Error("Rental record not found.");
    return await rentalRepository.update(id, {
      highlight_color: highlightColor || null,
    });
  }

  // 5. COMMENTS & LIVE NOTIFICATIONS (No Admin Approval Needed)
  async getComments(rentalId) {
    return await RequisitionComment.findAll({
      where: { rental_id: rentalId },
      order: [["comment_id", "ASC"]],
    });
  }

  async addComment(rentalId, commentText, reqUser) {
    if (!commentText || !commentText.trim()) {
      throw new Error("Comment text is required.");
    }

    const rental = await rentalRepository.findById(rentalId, reqUser);
    if (!rental) throw new Error("Requisition not found.");

    const careCenterName = await this.getCareCenterName(rental.care_center_id);
    const cleanComment = commentText.trim();
    const actorName = reqUser?.name || "User";
    const actorRole = reqUser?.role || "user";

    const transaction = await sequelize.transaction();
    try {
      const comment = await RequisitionComment.create(
        {
          rental_id: rentalId,
          user_id: reqUser?.user_id || null,
          user_name: actorName,
          user_role: actorRole,
          comment_text: cleanComment,
        },
        { transaction }
      );

      // Record in Activity Log immediately (no approval required)
      await activityService.logActivity(
        {
          action: "COMMENT",
          module: "Rental",
          description: `Req #${rentalId}, new comment posted by ${actorName} (${actorRole})`,
          actor_name: actorName,
          actor_role: actorRole,
          metadata: {
            rental_id: Number(rentalId),
            care_center: careCenterName,
            comment: cleanComment,
          },
        },
        { transaction }
      );

      // Push to Notification Box
      await Notification.create(
        {
          rental_id: rentalId,
          actor_name: actorName,
          actor_role: actorRole,
          message: `Req #${rentalId} (${rental.patient_name}): "${cleanComment.slice(0, 80)}${cleanComment.length > 80 ? "..." : ""}"`,
          is_read: false,
        },
        { transaction }
      );

      await transaction.commit();
      return comment;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getNotifications() {
    return await Notification.findAll({
      order: [["notification_id", "DESC"]],
      limit: 30,
    });
  }

  async markNotificationsRead(notificationId = null) {
    if (notificationId) {
      await Notification.update(
        { is_read: true },
        { where: { notification_id: notificationId } }
      );
    } else {
      await Notification.update({ is_read: true }, { where: { is_read: false } });
    }
    return true;
  }

  async deleteRental(id, reqUser = null, options = {}) {
    const rental = await rentalRepository.findById(id);
    const deleted = await rentalRepository.delete(id, options);

    if (!deleted) {
      throw new Error("Rental record not found.");
    }

    await activityService.logActivity(
      {
        action: "DELETE",
        module: "Rental",
        description: `Temporarily deleted rental record ID ${id} (${rental?.patient_name || ""})`,
        actor_name: reqUser?.name || "System Admin",
        actor_role: reqUser?.role || "admin",
        metadata: { rental_id: id },
      },
      options
    );

    return true;
  }

  async restoreRental(id, reqUser = null, options = {}) {
    const rental = await rentalRepository.findByIdWithDeleted(id);
    const restored = await rentalRepository.restore(id, options);

    if (!restored) {
      throw new Error("Rental record not found or not deleted.");
    }

    await activityService.logActivity(
      {
        action: "RESTORE",
        module: "Rental",
        description: `Restored rental record ID ${id} (${rental?.patient_name || ""})`,
        actor_name: reqUser?.name || "System Admin",
        actor_role: reqUser?.role || "admin",
        metadata: { rental_id: id },
      },
      options
    );

    return true;
  }
}

export default new RentalService();