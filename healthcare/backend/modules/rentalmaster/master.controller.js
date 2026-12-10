


// import fs from "fs";
// import path from "path";
// import rentalService from "./master.service.js";

// const uploadPath = path.join(process.cwd(), "uploads", "documents");

// const cleanDate = (value) => {
//   if (
//     !value ||
//     value === "" ||
//     value === "Invalid date" ||
//     value === "null" ||
//     value === "undefined"
//   ) {
//     return null;
//   }
//   return value;
// };

// const parseAccessoryId = (value) => {
//   if (!value) return [];
//   if (Array.isArray(value)) return value;
//   if (typeof value === "string") {
//     try {
//       const parsed = JSON.parse(value);
//       return Array.isArray(parsed) ? parsed : [];
//     } catch {
//       return [];
//     }
//   }
//   return [];
// };

// export const createRental = async (req, res) => {
//   try {
//     let assetPhotos = [];
//     if (req.files?.asset_photos?.length > 0) {
//       assetPhotos = req.files.asset_photos.map((file) => file.filename);
//     }

//     const rentalData = {
//       ...req.body,
//       device_id: req.body.device_id ? Number(req.body.device_id) : null,
//       care_center_id:
//         req.body.care_center_id && req.body.care_center_id !== "other"
//           ? Number(req.body.care_center_id)
//           : null,
//       rental_charge: req.body.rental_charge ? Number(req.body.rental_charge) : 0,
//       deposit_advance: req.body.deposit_advance ? Number(req.body.deposit_advance) : 0,
//       installation_charge: req.body.installation_charge ? Number(req.body.installation_charge) : 0,
//       patient_age: req.body.patient_age ? Number(req.body.patient_age) : null,

//       record_date: cleanDate(req.body.record_date),
//       login_date: cleanDate(req.body.login_date),
//       notify_date: cleanDate(req.body.notify_date),
//       login_out_date: cleanDate(req.body.login_out_date),
//       recall_date: cleanDate(req.body.recall_date),

//       accessory_id: parseAccessoryId(req.body.accessory_id),
//       asset_photos: assetPhotos,

//       serial_no: req.body.serial_no || null,
//       internal_notes: req.body.internal_notes || null,
//     };

//     delete rentalData.care_center_name;
//     delete rentalData.device;
//     delete rentalData.careCenter;
//     delete rentalData.existing_asset_photos;

//     const rental = await rentalService.createRental(rentalData, req.user);

//     return res.status(201).json({
//       success: true,
//       message: "Rental created successfully.",
//       data: rental,
//     });
//   } catch (error) {
//     console.error("CREATE RENTAL ERROR →", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const getAllRentals = async (req, res) => {
//   try {
//     console.log("GET ALL RENTALS QUERY →", req.query);
//     const rentals = await rentalService.getAllRentals(req.query);
//     return res.status(200).json({
//       success: true,
//       count: rentals.length,
//       data: rentals,
//     });
//   } catch (error) {
//     console.error("GET ALL RENTALS ERROR →", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const getAllRentalsIncludingDeleted = async (req, res) => {
//   try {
//     console.log("GET ALL RENTALS WITH DELETED QUERY →", req.query);
//     const rentals = await rentalService.getAllRentalsWithDeleted(req.query);
//     return res.status(200).json({
//       success: true,
//       count: rentals.length,
//       data: rentals,
//     });
//   } catch (error) {
//     console.error("GET ALL RENTALS WITH DELETED ERROR →", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const getRentalById = async (req, res) => {
//   try {
//     const rental = await rentalService.getRentalById(req.params.id);
//     return res.status(200).json({
//       success: true,
//       data: rental,
//     });
//   } catch (error) {
//     return res.status(404).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const updateRental = async (req, res) => {
//   try {
//     const rental = await rentalService.getRentalById(req.params.id);
//     if (!rental) {
//       return res.status(404).json({
//         success: false,
//         message: "Rental not found.",
//       });
//     }

//     let assetPhotos = rental.asset_photos || [];
//     if (req.files?.asset_photos?.length > 0) {
//       if (Array.isArray(assetPhotos)) {
//         assetPhotos.forEach((image) => {
//           const imagePath = path.join(uploadPath, image);
//           if (fs.existsSync(imagePath)) {
//             fs.unlinkSync(imagePath);
//           }
//         });
//       }
//       assetPhotos = req.files.asset_photos.map((file) => file.filename);
//     } else if (req.body.existing_asset_photos) {
//       try {
//         const existing = JSON.parse(req.body.existing_asset_photos);
//         if (Array.isArray(existing)) {
//           assetPhotos = existing;
//         }
//       } catch {}
//     }

//     const updateData = {
//       ...req.body,
//       device_id: req.body.device_id ? Number(req.body.device_id) : null,
//       care_center_id:
//         req.body.care_center_id && req.body.care_center_id !== "other"
//           ? Number(req.body.care_center_id)
//           : null,
//       rental_charge: req.body.rental_charge ? Number(req.body.rental_charge) : 0,
//       deposit_advance: req.body.deposit_advance ? Number(req.body.deposit_advance) : 0,
//       installation_charge: req.body.installation_charge ? Number(req.body.installation_charge) : 0,
//       patient_age: req.body.patient_age ? Number(req.body.patient_age) : null,

//       record_date: cleanDate(req.body.record_date),
//       login_date: cleanDate(req.body.login_date),
//       notify_date: cleanDate(req.body.notify_date),
//       login_out_date: cleanDate(req.body.login_out_date),
//       recall_date: cleanDate(req.body.recall_date),

//       accessory_id: parseAccessoryId(req.body.accessory_id),
//       asset_photos: assetPhotos,

//       serial_no: req.body.serial_no || null,
//       internal_notes: req.body.internal_notes || null,
//     };

//     delete updateData.care_center_name;
//     delete updateData.device;
//     delete updateData.careCenter;
//     delete updateData.existing_asset_photos;

//     const updatedRental = await rentalService.updateRental(
//       req.params.id,
//       updateData,
//       req.user
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Rental updated successfully.",
//       data: updatedRental,
//     });
//   } catch (error) {
//     console.error("UPDATE RENTAL ERROR →", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const deleteRental = async (req, res) => {
//   try {
//     await rentalService.deleteRental(req.params.id, req.user);
//     return res.status(200).json({
//       success: true,
//       message: "Rental temporarily deleted successfully.",
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// export const restoreRental = async (req, res) => {
//   try {
//     await rentalService.restoreRental(req.params.id, req.user);
//     return res.status(200).json({
//       success: true,
//       message: "Rental restored successfully.",
//     });
//   } catch (error) {
//     return res.status(400).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };





import fs from "fs";
import path from "path";
import rentalService from "./master.service.js";

const uploadPath = path.join(process.cwd(), "uploads", "documents");

const cleanDate = (value) => {
  if (
    !value ||
    value === "" ||
    value === "Invalid date" ||
    value === "null" ||
    value === "undefined"
  ) {
    return null;
  }
  return value;
};

const parseAccessoryId = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const createRental = async (req, res) => {
  try {
    let assetPhotos = [];
    if (req.files?.asset_photos?.length > 0) {
      assetPhotos = req.files.asset_photos.map((file) => file.filename);
    }

    const rentalData = {
      ...req.body,
      device_id: req.body.device_id ? Number(req.body.device_id) : null,
      care_center_id:
        req.body.care_center_id && req.body.care_center_id !== "other"
          ? Number(req.body.care_center_id)
          : null,
      rental_charge: req.body.rental_charge ? Number(req.body.rental_charge) : 0,
      deposit_advance: req.body.deposit_advance ? Number(req.body.deposit_advance) : 0,
      installation_charge: req.body.installation_charge ? Number(req.body.installation_charge) : 0,
      patient_age: req.body.patient_age ? Number(req.body.patient_age) : null,
      record_date: cleanDate(req.body.record_date),
      login_date: cleanDate(req.body.login_date),
      notify_date: cleanDate(req.body.notify_date),
      login_out_date: cleanDate(req.body.login_out_date),
      recall_date: cleanDate(req.body.recall_date),
      accessory_id: parseAccessoryId(req.body.accessory_id),
      asset_photos: assetPhotos,
      serial_no: req.body.serial_no || null,
      internal_notes: req.body.internal_notes || null,
      highlight_color: req.body.highlight_color || null,
    };

    delete rentalData.care_center_name;
    delete rentalData.device;
    delete rentalData.careCenter;
    delete rentalData.existing_asset_photos;

    const rental = await rentalService.createRental(rentalData, req.user);

    const msg =
      req.user?.role === "delivery_express"
        ? "Deemed Request created and sent for Admin approval."
        : "Rental requisition created successfully.";

    return res.status(201).json({
      success: true,
      message: msg,
      data: rental,
    });
  } catch (error) {
    console.error("CREATE RENTAL ERROR →", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllRentals = async (req, res) => {
  try {
    const rentals = await rentalService.getAllRentals(req.query, req.user);
    return res.status(200).json({
      success: true,
      count: rentals.length,
      data: rentals,
    });
  } catch (error) {
    console.error("GET ALL RENTALS ERROR →", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllRentalsIncludingDeleted = async (req, res) => {
  try {
    const rentals = await rentalService.getAllRentalsWithDeleted(req.query);
    return res.status(200).json({
      success: true,
      count: rentals.length,
      data: rentals,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getRentalById = async (req, res) => {
  try {
    const rental = await rentalService.getRentalById(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      data: rental,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateRental = async (req, res) => {
  try {
    const rental = await rentalService.getRentalById(req.params.id);
    if (!rental) {
      return res.status(404).json({
        success: false,
        message: "Rental not found.",
      });
    }

    let assetPhotos = rental.asset_photos || [];
    if (req.files?.asset_photos?.length > 0) {
      if (Array.isArray(assetPhotos) && req.user?.role === "admin") {
        assetPhotos.forEach((image) => {
          const imagePath = path.join(uploadPath, image);
          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
          }
        });
      }
      assetPhotos = req.files.asset_photos.map((file) => file.filename);
    } else if (req.body.existing_asset_photos) {
      try {
        const existing = JSON.parse(req.body.existing_asset_photos);
        if (Array.isArray(existing)) {
          assetPhotos = existing;
        }
      } catch {}
    }

    const updateData = {
      ...req.body,
      device_id: req.body.device_id ? Number(req.body.device_id) : null,
      care_center_id:
        req.body.care_center_id && req.body.care_center_id !== "other"
          ? Number(req.body.care_center_id)
          : null,
      rental_charge: req.body.rental_charge ? Number(req.body.rental_charge) : 0,
      deposit_advance: req.body.deposit_advance ? Number(req.body.deposit_advance) : 0,
      installation_charge: req.body.installation_charge ? Number(req.body.installation_charge) : 0,
      patient_age: req.body.patient_age ? Number(req.body.patient_age) : null,
      record_date: cleanDate(req.body.record_date),
      login_date: cleanDate(req.body.login_date),
      notify_date: cleanDate(req.body.notify_date),
      login_out_date: cleanDate(req.body.login_out_date),
      recall_date: cleanDate(req.body.recall_date),
      accessory_id: parseAccessoryId(req.body.accessory_id),
      asset_photos: assetPhotos,
      serial_no: req.body.serial_no || null,
      internal_notes: req.body.internal_notes || null,
    };

    delete updateData.care_center_name;
    delete updateData.device;
    delete updateData.careCenter;
    delete updateData.existing_asset_photos;

    const updatedRental = await rentalService.updateRental(
      req.params.id,
      updateData,
      req.user
    );

    const msg =
      req.user?.role === "delivery_express"
        ? "Modification submitted as Deemed Request for Admin approval."
        : "Rental updated successfully.";

    return res.status(200).json({
      success: true,
      message: msg,
      data: updatedRental,
    });
  } catch (error) {
    console.error("UPDATE RENTAL ERROR →", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPendingRequests = async (req, res) => {
  try {
    const requests = await rentalService.getPendingRequests();
    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getHistoryTrail = async (req, res) => {
  try {
    const history = await rentalService.getHistoryTrail(req.params.id);
    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const reviewDeemedRequest = async (req, res) => {
  try {
    const { decision } = req.body; // 'APPROVED' or 'REJECTED'
    if (!["APPROVED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be APPROVED or REJECTED.",
      });
    }

    const updated = await rentalService.reviewDeemedRequest(
      req.params.requestId,
      decision,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: `Request ${decision.toLowerCase()} successfully.`,
      data: updated,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateHighlightColor = async (req, res) => {
  try {
    const updated = await rentalService.updateHighlightColor(
      req.params.id,
      req.body.highlight_color
    );
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getComments = async (req, res) => {
  try {
    const comments = await rentalService.getComments(req.params.id);
    return res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addComment = async (req, res) => {
  try {
    const comment = await rentalService.addComment(
      req.params.id,
      req.body.comment_text,
      req.user
    );
    return res.status(201).json({
      success: true,
      message: "Comment posted.",
      data: comment,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await rentalService.getNotifications();
    return res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markNotificationsRead = async (req, res) => {
  try {
    await rentalService.markNotificationsRead(req.body?.notification_id || null);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteRental = async (req, res) => {
  try {
    await rentalService.deleteRental(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Rental temporarily deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const restoreRental = async (req, res) => {
  try {
    await rentalService.restoreRental(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Rental restored successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};