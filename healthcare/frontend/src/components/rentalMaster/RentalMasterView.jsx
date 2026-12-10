// import React, { useState, useEffect } from "react";
// import { useLocation, useNavigate, useParams } from "react-router-dom";
// import DashboardLayout from "../Admin/Layout";
// import jsPDF from "jspdf";
// import {
//   ArrowLeft,
//   Building2,
//   CalendarDays,
//   Camera,
//   CheckCircle2,
//   CircleDollarSign,
//   ClipboardList,
//   Clock3,
//   CreditCard,
//   Download,
//   FileText,
//   Hash,
//   IndianRupee,
//   Layers3,
//   MapPin,
//   Package,
//   Pencil,
//   Phone,
//   ShieldCheck,
//   Stethoscope,
//   UserRound,
//   UsersRound,
//   Wrench,
// } from "lucide-react";

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// export default function RentalView() {
//   const { id } = useParams();
//   const location = useLocation();
//   const navigate = useNavigate();

//   const rentalId =
//     id || location.state?.rental_id || location.state?.rental?.rental_id;

//   const [rental, setRental] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

//   useEffect(() => {
//     if (!rentalId) {
//       setError("No rental ID found.");
//       setIsLoading(false);
//       return;
//     }

//     const fetchRentalDetails = async () => {
//       try {
//         setIsLoading(true);
//         setError(null);

//         const token = localStorage.getItem("token");
//         const response = await fetch(
//           `${API_BASE_URL}/api/rentals/${rentalId}`,
//           {
//             method: "GET",
//             headers: {
//               "Content-Type": "application/json",
//               ...(token && { Authorization: `Bearer ${token}` }),
//             },
//           }
//         );

//         if (!response.ok) {
//           if (response.status === 404) throw new Error("Rental not found.");
//           if (response.status === 401)
//             throw new Error("Session expired. Please login again.");
//           throw new Error("Failed to load rental details.");
//         }

//         const result = await response.json();
//         setRental(result.success ? result.data : result);
//       } catch (err) {
//         console.error("Failed to fetch rental:", err);
//         setError(err.message || "Something went wrong while loading rental.");
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchRentalDetails();
//   }, [rentalId]);

//   const formatDate = (value) => {
//     if (!value) return "—";
//     const d = new Date(value);
//     if (Number.isNaN(d.getTime())) return String(value);
//     return d.toLocaleDateString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const formatDateTime = (value) => {
//     if (!value) return "—";
//     const d = new Date(value);
//     if (Number.isNaN(d.getTime())) return String(value);
//     return d.toLocaleString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//     });
//   };

//   const formatCurrency = (value) =>
//     Number(value || 0).toLocaleString("en-IN", {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     });

//   const getStatusStyle = (status) => {
//     const normalized = String(status || "").toUpperCase();
//     if (["ACTIVE", "RUNNING", "DELIVERED"].includes(normalized)) {
//       return {
//         label: normalized,
//         badge: "border-[#E3D9FF] bg-[#F3EFFF] text-[#5d2ed7]",
//         dot: "bg-[#5d2ed7]",
//       };
//     }
//     if (normalized === "INACTIVE") {
//       return {
//         label: "INACTIVE",
//         badge: "border-amber-200 bg-amber-50 text-amber-700",
//         dot: "bg-amber-400",
//       };
//     }
//     if (["CLOSED", "CLOSE", "CANCELLED"].includes(normalized)) {
//       return {
//         label: normalized,
//         badge: "border-slate-200 bg-slate-100 text-slate-600",
//         dot: "bg-slate-400",
//       };
//     }
//     return {
//       label: normalized || "UNKNOWN",
//       badge: "border-[#E3D9FF] bg-[#FAF8FF] text-[#7F6EA6]",
//       dot: "bg-[#9C8AC7]",
//     };
//   };

//   const getAccessoryList = () => {
//     if (Array.isArray(rental?.accessory_id)) {
//       return rental.accessory_id.map(String).filter(Boolean);
//     }
//     if (typeof rental?.accessory_id === "string") {
//       try {
//         const parsed = JSON.parse(rental.accessory_id);
//         if (Array.isArray(parsed)) return parsed.map(String);
//       } catch {}
//     }
//     if (Array.isArray(rental?.accessories)) {
//       return rental.accessories
//         .map((item) =>
//           typeof item === "string"
//             ? item
//             : item?.accessory_name || item?.name || item?.label
//         )
//         .filter(Boolean);
//     }
//     return [];
//   };

//   const getPhotoUrls = () => {
//     if (!Array.isArray(rental?.asset_photos)) return [];
//     return rental.asset_photos
//       .map((photo) => {
//         if (typeof photo === "string") return photo;
//         return photo?.url || photo?.path || photo?.photo_url || "";
//       })
//       .filter(Boolean);
//   };

//   // ===============================
//   // PROFESSIONAL PDF GENERATION
//   // ===============================
//   const generatePDF = () => {
//     if (!rental) return;
//     setIsGeneratingPdf(true);

//     try {
//       const doc = new jsPDF("p", "mm", "a4");
//       const pageWidth = doc.internal.pageSize.getWidth();
//       const pageHeight = doc.internal.pageSize.getHeight();
//       const margin = 14;
//       const contentWidth = pageWidth - margin * 2;
//       let y = 14;

//       const PRIMARY = [93, 46, 215];
//       const PRIMARY_DARK = [66, 30, 159];
//       const TEXT_MAIN = [34, 18, 77];
//       const TEXT_MUTED = [127, 110, 166];
//       const BG_LIGHT = [250, 248, 255];
//       const BORDER_COLOR = [227, 217, 255];

//       const ensureSpace = (neededHeight = 25) => {
//         if (y + neededHeight > pageHeight - 20) {
//           doc.addPage();
//           y = 16;
//         }
//       };

//       // Header Bar
//       doc.setFillColor(...PRIMARY_DARK);
//       doc.roundedRect(margin, y, contentWidth, 26, 3, 3, "F");

//       doc.setTextColor(255, 255, 255);
//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(14);
//       doc.text("ODCom Equipment Rental", margin + 7, y + 10);

//       doc.setFont("helvetica", "normal");
//       doc.setFontSize(8.5);
//       doc.setTextColor(216, 206, 249);
//       doc.text("OFFICIAL RENTAL REQUISITION REPORT", margin + 7, y + 18);

//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(12);
//       doc.setTextColor(255, 255, 255);
//       doc.text(`REQ #${rental.rental_id}`, pageWidth - margin - 7, y + 10, {
//         align: "right",
//       });

//       doc.setFont("helvetica", "normal");
//       doc.setFontSize(7.5);
//       doc.setTextColor(216, 206, 249);
//       doc.text(
//         `Generated: ${new Date().toLocaleString("en-GB")}`,
//         pageWidth - margin - 7,
//         y + 18,
//         { align: "right" }
//       );

//       y += 31;

//       // Status Bar
//       doc.setFillColor(...BG_LIGHT);
//       doc.setDrawColor(...BORDER_COLOR);
//       doc.roundedRect(margin, y, contentWidth, 14, 2, 2, "FD");

//       const rawStatus = (rental.status || "ACTIVE").toUpperCase();
//       doc.setFontSize(8);
//       doc.setFont("helvetica", "bold");
//       doc.setTextColor(...PRIMARY);
//       doc.text(`STATUS: ${rawStatus}`, margin + 5, y + 9);

//       doc.setFontSize(8);
//       doc.setFont("helvetica", "normal");
//       doc.setTextColor(...TEXT_MUTED);
//       doc.text(
//         `Deal: ${rental.deal_type || "—"}  |  Mode: ${rental.mode_type || "—"}  |  Billing: ${rental.billing_type || "—"}`,
//         pageWidth - margin - 5,
//         y + 9,
//         { align: "right" }
//       );

//       y += 18;

//       const drawCard = (x, curY, width, title, rows) => {
//         const cardH = 11 + rows.length * 5.4;
//         doc.setFillColor(255, 255, 255);
//         doc.setDrawColor(...BORDER_COLOR);
//         doc.roundedRect(x, curY, width, cardH, 2, 2, "FD");

//         doc.setFillColor(...BG_LIGHT);
//         doc.roundedRect(x, curY, width, 7, 2, 2, "F");
//         doc.line(x, curY + 7, x + width, curY + 7);

//         doc.setFont("helvetica", "bold");
//         doc.setFontSize(7.5);
//         doc.setTextColor(...PRIMARY);
//         doc.text(title, x + 4, curY + 5);

//         let rowY = curY + 12;
//         rows.forEach(([lbl, val]) => {
//           doc.setFont("helvetica", "bold");
//           doc.setFontSize(7);
//           doc.setTextColor(...TEXT_MUTED);
//           doc.text(lbl, x + 4, rowY);

//           doc.setFont("helvetica", "bold");
//           doc.setTextColor(...TEXT_MAIN);
//           const safeVal = String(val || "—");
//           const truncated = doc.splitTextToSize(safeVal, width - 40)[0];
//           doc.text(truncated, x + width - 4, rowY, { align: "right" });
//           rowY += 5.4;
//         });

//         return cardH;
//       };

//       const colW = (contentWidth - 5) / 2;

//       // Section 1: Equipment & Care Center
//       ensureSpace(50);
//       const h1 = drawCard(margin, y, colW, "EQUIPMENT DETAILS", [
//         ["Device ID", rental.device_id || "—"],
//         ["Device Name", rental.device?.device_name || "—"],
//         ["Serial No.", rental.serial_no || "—"],
//         ["Deal Type", rental.deal_type || "—"],
//         ["Unit Type", rental.unit_type || "—"],
//         ["Mode Type", rental.mode_type || "—"],
//       ]);

//       const h2 = drawCard(margin + colW + 5, y, colW, "CARE CENTER DETAILS", [
//         ["Care Center ID", rental.care_center_id || "—"],
//         ["Care Center", rental.careCenter?.carecenter_name || rental.care_center_name || "Direct / Other"],
//         ["Bed No.", rental.care_bed_no || "—"],
//         ["Doctor / POC", rental.care_poc_name || "—"],
//         ["POC Mobile", rental.mob_no || "—"],
//         ["Alt Mobile", rental.alternative_mob_no || "—"],
//         ["Referral", rental.care_referal || "—"],
//       ]);
//       y += Math.max(h1, h2) + 5;

//       // Section 2: Patient & Dates
//       ensureSpace(50);
//       const h3 = drawCard(margin, y, colW, "PATIENT DETAILS", [
//         ["Patient Name", rental.patient_name || "—"],
//         ["Age", rental.patient_age ? `${rental.patient_age} Yrs` : "—"],
//         ["Mobile", rental.patient_mob_no || "—"],
//         ["Alt Mobile", rental.patient_alternative_mob_no || "—"],
//         ["Attendant", rental.patient_attendant_name || "—"],
//       ]);

//       const h4 = drawCard(margin + colW + 5, y, colW, "CRITICAL DATES & ACCESSORIES", [
//         ["Record Date", formatDate(rental.record_date)],
//         ["Log In Date", formatDate(rental.login_date)],
//         ["Notify Date", formatDate(rental.notify_date)],
//         ["Log Out Date", formatDate(rental.login_out_date)],
//         ["Recall Date", formatDate(rental.recall_date)],
//         ["Accessories", getAccessoryList().join(", ") || "None"],
//       ]);
//       y += Math.max(h3, h4) + 6;

//       // Commercial Summary
//       ensureSpace(28);
//       doc.setFillColor(...BG_LIGHT);
//       doc.setDrawColor(...BORDER_COLOR);
//       doc.roundedRect(margin, y, contentWidth, 23, 2, 2, "FD");

//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(8);
//       doc.setTextColor(...PRIMARY);
//       doc.text("COMMERCIAL SUMMARY", margin + 5, y + 6);

//       const cellW = contentWidth / 3;
//       const chargeItems = [
//         { label: "Rental Charge", val: `INR ${formatCurrency(rental.rental_charge)}` },
//         { label: "Deposit / Advance", val: `INR ${formatCurrency(rental.deposit_advance)}` },
//         { label: "Installation Charge", val: `INR ${formatCurrency(rental.installation_charge)}` },
//       ];

//       chargeItems.forEach((item, index) => {
//         const itemX = margin + index * cellW;
//         doc.setFont("helvetica", "normal");
//         doc.setFontSize(7);
//         doc.setTextColor(...TEXT_MUTED);
//         doc.text(item.label.toUpperCase(), itemX + 6, y + 12);

//         doc.setFont("helvetica", "bold");
//         doc.setFontSize(10);
//         doc.setTextColor(...TEXT_MAIN);
//         doc.text(item.val, itemX + 6, y + 19);

//         if (index < 2) {
//           doc.setDrawColor(...BORDER_COLOR);
//           doc.line(itemX + cellW, y + 8, itemX + cellW, y + 21);
//         }
//       });
//       y += 28;

//       // Notes & Addresses
//       const textBlocks = [
//         rental.care_address && { title: "Care Center Address", text: rental.care_address },
//         rental.patient_delivery_address && { title: "Patient Delivery Address", text: rental.patient_delivery_address },
//         rental.notes && { title: "Transaction Notes", text: rental.notes },
//         rental.internal_notes && { title: "Internal Notes", text: rental.internal_notes },
//       ].filter(Boolean);

//       textBlocks.forEach((block) => {
//         ensureSpace(18);
//         doc.setDrawColor(...BORDER_COLOR);
//         doc.setFillColor(255, 255, 255);
//         doc.roundedRect(margin, y, contentWidth, 15, 2, 2, "FD");

//         doc.setFont("helvetica", "bold");
//         doc.setFontSize(7);
//         doc.setTextColor(...PRIMARY);
//         doc.text(block.title.toUpperCase(), margin + 5, y + 5);

//         doc.setFont("helvetica", "normal");
//         doc.setFontSize(7.5);
//         doc.setTextColor(...TEXT_MAIN);
//         const splitText = doc.splitTextToSize(block.text, contentWidth - 10);
//         doc.text(splitText.slice(0, 2), margin + 5, y + 10.5);

//         y += 18;
//       });

//       // Footers
//       const pageCount = doc.internal.getNumberOfPages();
//       for (let i = 1; i <= pageCount; i++) {
//         doc.setPage(i);
//         doc.setDrawColor(...BORDER_COLOR);
//         doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

//         doc.setFontSize(7);
//         doc.setFont("helvetica", "normal");
//         doc.setTextColor(145, 135, 170);
//         doc.text("ODCom Equipment Rental System — Official Record", margin, pageHeight - 8);
//         doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 8, {
//           align: "right",
//         });
//       }

//       doc.save(`Rental_${rental.rental_id}_${rental.patient_name || "Requisition"}.pdf`);
//     } catch (err) {
//       console.error("PDF generation failed:", err);
//       alert("Failed to generate PDF. Please try again.");
//     } finally {
//       setIsGeneratingPdf(false);
//     }
//   };

//   const statusStyle = rental ? getStatusStyle(rental.status) : null;
//   const accessoryList = rental ? getAccessoryList() : [];
//   const photoUrls = rental ? getPhotoUrls() : [];

//   const infoRow = (label, value, Icon = null) => (
//     <div className="flex items-start justify-between gap-4 border-b border-[#F3EFFF] py-2.5 last:border-b-0">
//       <div className="flex min-w-0 items-center gap-2">
//         {Icon && (
//           <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#5d2ed7]">
//             <Icon size={13} strokeWidth={2} />
//           </span>
//         )}
//         <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7BB5]">
//           {label}
//         </span>
//       </div>
//       <div className="max-w-[58%] text-right text-[11.5px] font-extrabold leading-5 text-[#22124D] break-words">
//         {value ?? "—"}
//       </div>
//     </div>
//   );

//   if (isLoading) {
//     return (
//       <DashboardLayout>
//         <div className="flex min-h-[72vh] items-center justify-center bg-[#FAF8FF] px-4">
//           <div className="w-full max-w-sm rounded-[24px] border border-[#E3D9FF] bg-white p-8 text-center shadow-lg">
//             <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EFFF] text-[#5d2ed7]">
//               <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-[#D3C4FC] border-t-[#5d2ed7]" />
//             </div>
//             <h3 className="mt-4 text-[15px] font-extrabold text-[#22124D]">
//               Loading Rental Record
//             </h3>
//             <p className="mt-1.5 text-[10.5px] font-medium text-[#8B7BB5]">
//               Retrieving complete rental details...
//             </p>
//           </div>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   if (error || !rental) {
//     return (
//       <DashboardLayout>
//         <div className="flex min-h-[72vh] items-center justify-center bg-[#FAF8FF] px-4">
//           <div className="w-full max-w-md rounded-[24px] border border-rose-100 bg-white p-7 text-center shadow-lg">
//             <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
//               <ShieldCheck size={23} />
//             </div>
//             <h3 className="mt-4 text-[16px] font-extrabold text-[#22124D]">
//               Unable to load rental
//             </h3>
//             <p className="mt-2 text-[11px] font-medium text-rose-600">
//               {error || "Rental data could not be loaded."}
//             </p>
//             <button
//               type="button"
//               onClick={() => navigate("/rental-master")}
//               className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[#E3D9FF] bg-white px-4 text-[11px] font-bold text-[#553E82] hover:bg-[#FAF8FF]"
//             >
//               <ArrowLeft size={14} />
//               Back to Rental Master
//             </button>
//           </div>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout>
//       <div className="min-h-screen bg-[#FAF8FF]">
//         <div className="mx-auto w-full max-w-[1480px] space-y-4 px-3 py-4 sm:px-5 lg:px-6">
//           {/* HEADER */}
//           <section className="relative overflow-hidden rounded-[24px] border border-[#E3D9FF] bg-white shadow-sm">
//             <div className="relative flex flex-col gap-5 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
//               <div className="flex items-start gap-4">
//                 <button
//                   type="button"
//                   onClick={() => navigate("/rental-master")}
//                   className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D9FF] bg-white text-[#7F6EA6] hover:bg-[#F3EFFF] hover:text-[#5d2ed7]"
//                 >
//                   <ArrowLeft size={18} />
//                 </button>

//                 <div className="min-w-0">
//                   <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#8B7BB5]">
//                     <span>Rental Master ID #{rental.rental_id}</span>
//                     <span>•</span>
//                     <span>Created: {formatDateTime(rental.createdAt || rental.created_at)}</span>
//                   </div>

//                   <h1 className="text-[22px] font-extrabold tracking-tight text-[#22124D] sm:text-[26px]">
//                     Rental Requisition #{rental.rental_id}
//                   </h1>
//                 </div>
//               </div>

//               <div className="flex flex-wrap items-center gap-2.5">
//                 <span
//                   className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[10px] font-extrabold uppercase tracking-wider ${statusStyle.badge}`}
//                 >
//                   <span className={`h-2 w-2 rounded-full ${statusStyle.dot}`} />
//                   {statusStyle.label}
//                 </span>

//                 <button
//                   type="button"
//                   onClick={generatePDF}
//                   disabled={isGeneratingPdf}
//                   className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E3D9FF] bg-[#F3EFFF] px-4 text-[10.5px] font-extrabold text-[#5d2ed7] transition hover:bg-[#EAE2FF] disabled:opacity-60"
//                 >
//                   {isGeneratingPdf ? (
//                     <>
//                       <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#5d2ed7]/30 border-t-[#5d2ed7]" />
//                       Generating...
//                     </>
//                   ) : (
//                     <>
//                       <Download size={14} />
//                       Download PDF
//                     </>
//                   )}
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => navigate(`/rental-edit/${rental.rental_id}`)}
//                   className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-4 text-[10.5px] font-extrabold text-white shadow-md transition hover:-translate-y-[1px]"
//                 >
//                   <Pencil size={14} />
//                   Edit Requisition
//                 </button>
//               </div>
//             </div>
//           </section>

//           {/* TOP QUICK METRICS */}
//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
//             {[
//               {
//                 icon: Wrench,
//                 label: "Equipment Model",
//                 value: rental.device?.device_name || `Device ID #${rental.device_id}`,
//               },
//               {
//                 icon: Hash,
//                 label: "Serial Number",
//                 value: rental.serial_no || "Not Assigned",
//               },
//               {
//                 icon: UserRound,
//                 label: "Patient Name",
//                 value: rental.patient_name || "—",
//               },
//               {
//                 icon: CalendarDays,
//                 label: "Log In Date",
//                 value: formatDate(rental.login_date),
//               },
//             ].map((card) => (
//               <div
//                 key={card.label}
//                 className="rounded-[17px] border border-[#E3D9FF] bg-white px-4 py-3 shadow-sm"
//               >
//                 <div className="flex items-center gap-3">
//                   <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EFFF] text-[#5d2ed7]">
//                     <card.icon size={18} />
//                   </span>
//                   <div className="min-w-0">
//                     <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                       {card.label}
//                     </p>
//                     <p className="mt-0.5 truncate text-[12px] font-extrabold text-[#22124D]">
//                       {card.value}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* PRIMARY DATA GRID */}
//           <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
//             {/* 1. EQUIPMENT & CONFIG */}
//             <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
//               <div className="border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5 flex items-center justify-between">
//                 <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
//                   Equipment & Deal Configuration
//                 </span>
               
//               </div>
//               <div className="p-5">
//                 {/* <div className="rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
//                   <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                     Hardware Assigned
//                   </p>
                  
//                   <div className="mt-1 flex flex-wrap gap-2 text-[10.5px] font-semibold text-[#553E82]">
//                     <p className="mt-0.5 text-[14px] font-extrabold text-[#22124D]">
//                     {rental.device?.device_name || "Device Model"}
//                   </p>

//                     <span>Serial: <strong>{rental.serial_no || "—"}</strong></span>
                    
//                   </div>

//                   {accessoryList.length > 0 && (
//                     <div className="mt-2.5 flex flex-wrap gap-1.5">
//                       {accessoryList.map((item, i) => (
//                         <span
//                           key={i}
//                           className="rounded-lg border border-[#E3D9FF] bg-[#F3EFFF] px-2 py-0.5 text-[8.5px] font-bold text-[#5d2ed7]"
//                         >
//                           Accessory: {item}
//                         </span>
//                       ))}
//                     </div>
//                   )}
//                 </div> */}

//                 <div className="rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
//   <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//     Hardware Assigned
//   </p>

//   {/* Device name and Serial on one line */}
//   <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
//     <p className="text-[14px] font-extrabold text-[#22124D]">
//       {rental.device?.device_name || "Device Model"}
//     </p>

//     <span className="text-[11px] font-medium text-[#553E82]">
//       Serial: <strong className="font-bold text-[#22124D]">{rental.serial_no || "—"}</strong>
//     </span>
//   </div>

//   {accessoryList.length > 0 && (
//     <div className="mt-2.5 flex flex-wrap gap-1.5">
//       {accessoryList.map((item, i) => (
//         <span
//           key={i}
//           className="rounded-lg border border-[#E3D9FF] bg-[#F3EFFF] px-2 py-0.5 text-[8.5px] font-bold text-[#5d2ed7]"
//         >
//           Accessory: {item}
//         </span>
//       ))}
//     </div>
//   )}
// </div>

//                 <div className="mt-3 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
//                   {infoRow("Deal Type", rental.deal_type, Layers3)}
//                   {infoRow("Unit Type", rental.unit_type, Package)}
//                   {infoRow("Mode Type", rental.mode_type, CreditCard)}
//                   {infoRow("Status", rental.status, CheckCircle2)}
//                   {infoRow("Record Date", formatDate(rental.record_date), CalendarDays)}
//                   {infoRow("Login Date", formatDate(rental.login_date), CalendarDays)}
//                   {infoRow("Notify Date", formatDate(rental.notify_date), Clock3)}
//                   {infoRow("Logout Date", formatDate(rental.login_out_date), CalendarDays)}
//                   {infoRow("Recall Date", formatDate(rental.recall_date), Clock3)}
//                 </div>
//               </div>
//             </section>

//             {/* 2. COMMERCIAL & FINANCIALS */}
//             <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
//               <div className="border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5 flex items-center justify-between">
//                 <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
//                   Commercial Breakdown
//                 </span>
//                 <span className="text-[9.5px] font-bold text-[#8B7BB5]">
//                   Billing Mode: {rental.billing_type || "—"}
//                 </span>
//               </div>
//               <div className="p-5">
//                 <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//                   {[
//                     ["Rental Charge", rental.rental_charge],
//                     ["Deposit / Advance", rental.deposit_advance],
//                     ["Installation", rental.installation_charge],
//                   ].map(([label, value]) => (
//                     <div
//                       key={label}
//                       className="rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3.5"
//                     >
//                       <div className="flex items-center gap-1.5 text-[#5d2ed7]">
//                         <IndianRupee size={13} />
//                         <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                           {label}
//                         </span>
//                       </div>
//                       <p className="mt-2 text-[16px] font-extrabold text-[#22124D]">
//                         ₹{formatCurrency(value)}
//                       </p>
//                     </div>
//                   ))}
//                 </div>

//                 {/* <div className="mt-4 rounded-[15px] border border-[#E3D9FF] bg-white p-4">
//                   <div className="flex items-center justify-between">
//                     <div>
//                       <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                         Gross Initial Outflow / Booking Total
//                       </p>
//                       <p className="text-[11px] font-medium text-[#7F6EA6]">
//                         Rental Charge + Deposit + Installation
//                       </p>
//                     </div>
//                     <div className="text-right text-[17px] font-black text-[#5d2ed7]">
//                       ₹{formatCurrency(
//                         Number(rental.rental_charge || 0) +
//                         Number(rental.deposit_advance || 0) +
//                         Number(rental.installation_charge || 0)
//                       )}
//                     </div>
//                   </div>
//                 </div> */}

//                 <div className="mt-3">
//                   {infoRow("Billing Cycle Type", rental.billing_type, CreditCard)}
//                   {infoRow("Payment Mode", rental.mode_type, Layers3)}
//                   {infoRow("Created At", formatDateTime(rental.createdAt || rental.created_at), Clock3)}
//                   {infoRow("Last Updated", formatDateTime(rental.updatedAt || rental.updated_at), Clock3)}
//                 </div>
//               </div>
//             </section>

//             {/* 3. CARE CENTER DETAILS */}
//             <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
//               <div className="border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5 flex items-center justify-between">
//                 <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
//                   Care Center & Clinical Info
//                 </span>
//                 <span className="text-[9.5px] font-bold text-[#8B7BB5]">
//                   Center ID: {rental.care_center_id || "Direct"}
//                 </span>
//               </div>
//               <div className="p-5">
//                 <div className="mb-3 rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
//                   <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                     Care Center Name
//                   </p>
//                   <p className="mt-0.5 text-[13.5px] font-extrabold text-[#22124D]">
//                     {rental.careCenter?.carecenter_name ||
//                       rental.care_center_name ||
//                       "Direct / Independent Requisition"}
//                   </p>

//                   {infoRow("Bed No.", rental.care_bed_no, Building2)}
//                 </div>

//                 <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
//                   {/* {infoRow("Care Center ID", rental.care_center_id, Building2)} */}
                  
//                   {infoRow("POC Contact", rental.mob_no, Phone)}
//                   {infoRow("Alternative Contact", rental.alternative_mob_no, Phone)}
//                   {infoRow("Doctor / POC", rental.care_poc_name, Stethoscope)}
//                   {infoRow("Referral Source", rental.care_referal, UsersRound)}
//                 </div>

//                 <div className="mt-3 rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
//                   <div className="mb-1.5 flex items-center gap-2">
//                     <MapPin size={13} className="text-[#5d2ed7]" />
//                     <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                       Care Center  Address
//                     </span>
//                   </div>
//                   <p className="text-[11px] font-semibold leading-5 text-[#553E82]">
//                     {rental.care_address || "No clinical address recorded."}
//                   </p>
//                 </div>
//               </div>
//             </section>

//             {/* 4. PATIENT & DELIVERY */}
//             <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
//               <div className="border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5 flex items-center justify-between">
//                 <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
//                   Patient & Delivery Information
//                 </span>
//                 <span className="text-[9.5px] font-bold text-[#8B7BB5]">
//                   {rental.patient_age ? `${rental.patient_age} Years Old` : "Age N/A"}
//                 </span>
//               </div>
//               <div className="p-5">
//                 <div className="mb-3 rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
//                   <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                     Patient Full Name
//                   </p>
//                   <div className="mt-0.5 flex items-center justify-between">
//                     <p className="text-[14px] font-extrabold text-[#22124D]">
//                       {rental.patient_name || "—"}
//                     </p>
//                     {rental.patient_age && (
//                       <span className="rounded-md border border-[#E3D9FF] bg-white px-2 py-0.5 text-[9px] font-bold text-[#7F6EA6]">
//                         {rental.patient_age} Years
//                       </span>
//                     )}
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
//                   {infoRow("Attendant Name", rental.patient_attendant_name, UsersRound)}
//                   {/* {infoRow("Attendant Details", rental.patient_attendant_name ? "Recorded" : "—", ShieldCheck)} */}
//                   {infoRow("Patient Contact", rental.patient_mob_no, Phone)}
//                   {infoRow("Alt Patient Contact", rental.patient_alternative_mob_no, Phone)}
                  
//                 </div>

//                 <div className="mt-3 rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
//                   <div className="mb-1.5 flex items-center gap-2">
//                     <MapPin size={13} className="text-[#5d2ed7]" />
//                     <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                        Address
//                     </span>
//                   </div>
//                   <p className="text-[11px] font-semibold leading-5 text-[#553E82]">
//                     {rental.patient_delivery_address || "No delivery address recorded."}
//                   </p>
//                 </div>
//               </div>
//             </section>
//           </div>

//           {/* NOTES & REMARKS */}
//           {(rental.notes || rental.internal_notes) && (
//             <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
//               <div className="border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
//                 <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
//                   Requisition Remarks & Internal Notes
//                 </span>
//               </div>
//               <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
//                 {rental.notes && (
//                   <div className="rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
//                     <p className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                       Transaction Notes (Customer Facing)
//                     </p>
//                     <p className="whitespace-pre-wrap text-[11px] font-medium leading-6 text-[#553E82]">
//                       {rental.notes}
//                     </p>
//                   </div>
//                 )}
//                 {rental.internal_notes && (
//                   <div className="rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
//                     <p className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
//                       Internal Operations Notes (System Only)
//                     </p>
//                     <p className="whitespace-pre-wrap text-[11px] font-medium leading-6 text-[#553E82]">
//                       {rental.internal_notes}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </section>
//           )}

//           {/* ASSET PHOTOS */}
//           {photoUrls.length > 0 && (
//             <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
//               <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
//                 <div className="flex items-center gap-2.5">
//                   <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#5d2ed7]">
//                     <Camera size={15} />
//                   </span>
//                   <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
//                     Asset Handover & Physical Evidence Photos
//                   </span>
//                 </div>
//                 <span className="rounded-full border border-[#E3D9FF] bg-[#F3EFFF] px-2.5 py-1 text-[9px] font-extrabold text-[#5d2ed7]">
//                   {photoUrls.length} File{photoUrls.length !== 1 ? "s" : ""}
//                 </span>
//               </div>

//               <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
//                 {photoUrls.map((photo, index) => {
//                   const source = photo.startsWith("http")
//                     ? photo
//                     : `${API_BASE_URL}${photo}`;
//                   return (
//                     <a
//                       key={index}
//                       href={source}
//                       target="_blank"
//                       rel="noreferrer"
//                       className="group relative overflow-hidden rounded-[14px] border border-[#E3D9FF] bg-[#FAF8FF]"
//                     >
//                       <img
//                         src={source}
//                         alt={`Asset Document ${index + 1}`}
//                         className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.03]"
//                       />
//                     </a>
//                   );
//                 })}
//               </div>
//             </section>
//           )}

//           {/* BOTTOM ACTIONS BAR */}
//           <div className="flex flex-col gap-3 rounded-[18px] border border-[#E3D9FF] bg-white px-4 py-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
//             <div className="flex items-center gap-3">
//               <span className="hidden h-9 w-9 items-center justify-center rounded-xl bg-[#F3EFFF] text-[#5d2ed7] sm:flex">
//                 <CheckCircle2 size={17} />
//               </span>
//               <div>
//                 <p className="text-[10.5px] font-extrabold text-[#22124D]">
//                   All rental model attributes are loaded and up-to-date
//                 </p>
//                 <p className="mt-0.5 text-[9px] text-[#8B7BB5]">
//                   Sequelize model: rental_master • Primary key ID #{rental.rental_id}
//                 </p>
//               </div>
//             </div>

//             <div className="flex items-center gap-2.5">
//               <button
//                 type="button"
//                 onClick={() => navigate("/rental-master")}
//                 className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-[#E3D9FF] bg-white px-4 text-[11px] font-bold text-[#553E82] hover:bg-[#FAF8FF] sm:flex-none"
//               >
//                 <ArrowLeft size={14} />
//                 Back to Master
//               </button>

//               <button
//                 type="button"
//                 onClick={generatePDF}
//                 disabled={isGeneratingPdf}
//                 className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E3D9FF] bg-[#F3EFFF] px-4 text-[11px] font-extrabold text-[#5d2ed7] hover:bg-[#EAE2FF] disabled:opacity-60"
//               >
//                 <Download size={14} />
//                 Download PDF
//               </button>

//               <button
//                 type="button"
//                 onClick={() => navigate(`/rental-edit/${rental.rental_id}`)}
//                 className="flex h-10 flex-[1.3] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-5 text-[11px] font-extrabold text-white shadow-md sm:flex-none"
//               >
//                 <Pencil size={14} />
//                 Edit Record
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }









import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../Admin/Layout";
import jsPDF from "jspdf";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  Eye,
  Hash,
  History,
  IndianRupee,
  Layers3,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Send,
  ShieldCheck,
  Stethoscope,
  UserRound,
  UsersRound,
  Wrench,
  X,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

export default function RentalMasterView() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const rentalId =
    id || location.state?.rental_id || location.state?.rental?.rental_id;

  const currentUser = useMemo(() => getCurrentUser(), []);
  const userRole = currentUser.role || "admin";
  const isStaff = ["admin", "delivery_express"].includes(userRole);

  const [rental, setRental] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // History Trail & Changes By Detail Modal
  const [historyTrail, setHistoryTrail] = useState([]);
  const [detailModalItem, setDetailModalItem] = useState(null);

  // Live Comments (No Approval Needed)
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [isPostingComment, setIsPostingComment] = useState(false);

  useEffect(() => {
    if (!rentalId) {
      setError("No rental ID found.");
      setIsLoading(false);
      return;
    }

    const fetchAllData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const token = localStorage.getItem("token");
        const headers = {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        };

        // 1. Fetch main requisition details
        const response = await fetch(
          `${API_BASE_URL}/api/rentals/${rentalId}`,
          { method: "GET", headers }
        );

        if (!response.ok) {
          if (response.status === 404) throw new Error("Rental not found.");
          if (response.status === 401)
            throw new Error("Session expired. Please login again.");
          if (response.status === 403)
            throw new Error("Access denied for this requisition.");
          throw new Error("Failed to load rental details.");
        }

        const result = await response.json();
        setRental(result.success ? result.data : result);

        // 2. Fetch live comments (all roles)
        const commentsRes = await fetch(
          `${API_BASE_URL}/api/rentals/${rentalId}/comments`,
          { headers }
        );
        if (commentsRes.ok) {
          const cData = await commentsRes.json();
          if (cData.success) setComments(cData.data || []);
        }

        // 3. Fetch History Trail (Admin & Delivery Express)
        if (isStaff) {
          const historyRes = await fetch(
            `${API_BASE_URL}/api/rentals/${rentalId}/history`,
            { headers }
          );
          if (historyRes.ok) {
            const hData = await historyRes.json();
            if (hData.success) setHistoryTrail(hData.data || []);
          }
        }
      } catch (err) {
        console.error("Failed to fetch rental:", err);
        setError(err.message || "Something went wrong while loading rental.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [rentalId, isStaff]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || isPostingComment) return;

    setIsPostingComment(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${API_BASE_URL}/api/rentals/${rentalId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: JSON.stringify({ comment_text: commentText.trim() }),
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to post comment.");
      }

      setComments((prev) => [...prev, data.data]);
      setCommentText("");
    } catch (err) {
      alert(err.message);
    } finally {
      setIsPostingComment(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (value) => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getStatusStyle = (status) => {
    const normalized = String(status || "").toUpperCase();
    if (["ACTIVE", "RUNNING", "DELIVERED"].includes(normalized)) {
      return {
        label: normalized,
        badge: "border-[#E3D9FF] bg-[#F3EFFF] text-[#5d2ed7]",
        dot: "bg-[#5d2ed7]",
      };
    }
    if (normalized === "INACTIVE") {
      return {
        label: "INACTIVE",
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-400",
      };
    }
    if (["CLOSED", "CLOSE", "CANCELLED"].includes(normalized)) {
      return {
        label: normalized,
        badge: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
      };
    }
    return {
      label: normalized || "UNKNOWN",
      badge: "border-[#E3D9FF] bg-[#FAF8FF] text-[#7F6EA6]",
      dot: "bg-[#9C8AC7]",
    };
  };

  const getAccessoryList = () => {
    if (Array.isArray(rental?.accessory_id)) {
      return rental.accessory_id.map(String).filter(Boolean);
    }
    if (typeof rental?.accessory_id === "string") {
      try {
        const parsed = JSON.parse(rental.accessory_id);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch {}
    }
    if (Array.isArray(rental?.accessories)) {
      return rental.accessories
        .map((item) =>
          typeof item === "string"
            ? item
            : item?.accessory_name || item?.name || item?.label
        )
        .filter(Boolean);
    }
    return [];
  };

  const getPhotoUrls = () => {
    if (!Array.isArray(rental?.asset_photos)) return [];
    return rental.asset_photos
      .map((photo) => {
        if (typeof photo === "string") {
          return photo.startsWith("http") ? photo : `/uploads/documents/${photo}`;
        }
        return photo?.url || photo?.path || photo?.photo_url || "";
      })
      .filter(Boolean);
  };

  // ===============================
  // CLIENT PDF GENERATION (INTERNAL NOTES STRICTLY EXCLUDED)
  // ===============================
  const generatePDF = () => {
    if (!rental) return;
    setIsGeneratingPdf(true);

    try {
      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      let y = 14;

      const PRIMARY = [93, 46, 215];
      const PRIMARY_DARK = [66, 30, 159];
      const TEXT_MAIN = [34, 18, 77];
      const TEXT_MUTED = [127, 110, 166];
      const BG_LIGHT = [250, 248, 255];
      const BORDER_COLOR = [227, 217, 255];

      const ensureSpace = (neededHeight = 25) => {
        if (y + neededHeight > pageHeight - 20) {
          doc.addPage();
          y = 16;
        }
      };

      // Header Bar
      doc.setFillColor(...PRIMARY_DARK);
      doc.roundedRect(margin, y, contentWidth, 26, 3, 3, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("ODCom Equipment Rental", margin + 7, y + 10);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(216, 206, 249);
      doc.text("OFFICIAL RENTAL REQUISITION REPORT", margin + 7, y + 18);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text(`REQ #${rental.rental_id}`, pageWidth - margin - 7, y + 10, {
        align: "right",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(216, 206, 249);
      doc.text(
        `Generated: ${new Date().toLocaleString("en-GB")}`,
        pageWidth - margin - 7,
        y + 18,
        { align: "right" }
      );

      y += 31;

      // Status Bar
      doc.setFillColor(...BG_LIGHT);
      doc.setDrawColor(...BORDER_COLOR);
      doc.roundedRect(margin, y, contentWidth, 14, 2, 2, "FD");

      const rawStatus = (rental.status || "ACTIVE").toUpperCase();
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...PRIMARY);
      doc.text(`STATUS: ${rawStatus}`, margin + 5, y + 9);

      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...TEXT_MUTED);
      doc.text(
        `Deal: ${rental.deal_type || "—"}  |  Mode: ${rental.mode_type || "—"}  |  Billing: ${rental.billing_type || "—"}`,
        pageWidth - margin - 5,
        y + 9,
        { align: "right" }
      );

      y += 18;

      const drawCard = (x, curY, width, title, rows) => {
        const cardH = 11 + rows.length * 5.4;
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...BORDER_COLOR);
        doc.roundedRect(x, curY, width, cardH, 2, 2, "FD");

        doc.setFillColor(...BG_LIGHT);
        doc.roundedRect(x, curY, width, 7, 2, 2, "F");
        doc.line(x, curY + 7, x + width, curY + 7);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(...PRIMARY);
        doc.text(title, x + 4, curY + 5);

        let rowY = curY + 12;
        rows.forEach(([lbl, val]) => {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(7);
          doc.setTextColor(...TEXT_MUTED);
          doc.text(lbl, x + 4, rowY);

          doc.setFont("helvetica", "bold");
          doc.setTextColor(...TEXT_MAIN);
          const safeVal = String(val || "—");
          const truncated = doc.splitTextToSize(safeVal, width - 40)[0];
          doc.text(truncated, x + width - 4, rowY, { align: "right" });
          rowY += 5.4;
        });

        return cardH;
      };

      const colW = (contentWidth - 5) / 2;

      // Section 1: Equipment & Care Center
      ensureSpace(50);
      const h1 = drawCard(margin, y, colW, "EQUIPMENT DETAILS", [
        ["Device ID", rental.device_id || "—"],
        ["Device Name", rental.device?.device_name || "—"],
        ["Serial No.", rental.serial_no || "—"],
        ["Deal Type", rental.deal_type || "—"],
        ["Unit Type", rental.unit_type || "—"],
        ["Mode Type", rental.mode_type || "—"],
      ]);

      const h2 = drawCard(margin + colW + 5, y, colW, "CARE CENTER DETAILS", [
        ["Care Center ID", rental.care_center_id || "—"],
        [
          "Care Center",
          rental.careCenter?.carecenter_name ||
            rental.care_center_name ||
            "Direct / Other",
        ],
        ["Bed No.", rental.care_bed_no || "—"],
        ["Doctor / POC", rental.care_poc_name || "—"],
        ["POC Mobile", rental.mob_no || "—"],
        ["Alt Mobile", rental.alternative_mob_no || "—"],
        ["Referral", rental.care_referal || "—"],
      ]);
      y += Math.max(h1, h2) + 5;

      // Section 2: Patient & Dates
      ensureSpace(50);
      const h3 = drawCard(margin, y, colW, "PATIENT DETAILS", [
        ["Patient Name", rental.patient_name || "—"],
        ["Age", rental.patient_age ? `${rental.patient_age} Yrs` : "—"],
        ["Mobile", rental.patient_mob_no || "—"],
        ["Alt Mobile", rental.patient_alternative_mob_no || "—"],
        ["Attendant", rental.patient_attendant_name || "—"],
      ]);

      const h4 = drawCard(
        margin + colW + 5,
        y,
        colW,
        "CRITICAL DATES & ACCESSORIES",
        [
          ["Record Date", formatDate(rental.record_date)],
          ["Log In Date", formatDate(rental.login_date)],
          ["Notify Date", formatDate(rental.notify_date)],
          ["Log Out Date", formatDate(rental.login_out_date)],
          ["Recall Date", formatDate(rental.recall_date)],
          ["Accessories", getAccessoryList().join(", ") || "None"],
        ]
      );
      y += Math.max(h3, h4) + 6;

      // Commercial Summary
      ensureSpace(28);
      doc.setFillColor(...BG_LIGHT);
      doc.setDrawColor(...BORDER_COLOR);
      doc.roundedRect(margin, y, contentWidth, 23, 2, 2, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...PRIMARY);
      doc.text("COMMERCIAL SUMMARY", margin + 5, y + 6);

      const cellW = contentWidth / 3;
      const chargeItems = [
        {
          label: "Rental Charge",
          val: `INR ${formatCurrency(rental.rental_charge)}`,
        },
        {
          label: "Deposit / Advance",
          val: `INR ${formatCurrency(rental.deposit_advance)}`,
        },
        {
          label: "Installation Charge",
          val: `INR ${formatCurrency(rental.installation_charge)}`,
        },
      ];

      chargeItems.forEach((item, index) => {
        const itemX = margin + index * cellW;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(...TEXT_MUTED);
        doc.text(item.label.toUpperCase(), itemX + 6, y + 12);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...TEXT_MAIN);
        doc.text(item.val, itemX + 6, y + 19);

        if (index < 2) {
          doc.setDrawColor(...BORDER_COLOR);
          doc.line(itemX + cellW, y + 8, itemX + cellW, y + 21);
        }
      });
      y += 28;

      // Client-Facing Notes & Addresses ONLY (rental.internal_notes is intentionally omitted)
      const textBlocks = [
        rental.care_address && {
          title: "Care Center Address",
          text: rental.care_address,
        },
        rental.patient_delivery_address && {
          title: "Patient Delivery Address",
          text: rental.patient_delivery_address,
        },
        rental.notes && { title: "Transaction Notes", text: rental.notes },
      ].filter(Boolean);

      textBlocks.forEach((block) => {
        ensureSpace(18);
        doc.setDrawColor(...BORDER_COLOR);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin, y, contentWidth, 15, 2, 2, "FD");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.setTextColor(...PRIMARY);
        doc.text(block.title.toUpperCase(), margin + 5, y + 5);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(...TEXT_MAIN);
        const splitText = doc.splitTextToSize(block.text, contentWidth - 10);
        doc.text(splitText.slice(0, 2), margin + 5, y + 10.5);

        y += 18;
      });

      // Footers
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setDrawColor(...BORDER_COLOR);
        doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(145, 135, 170);
        doc.text(
          "ODCom Equipment Rental System — Official Record",
          margin,
          pageHeight - 8
        );
        doc.text(
          `Page ${i} of ${pageCount}`,
          pageWidth - margin,
          pageHeight - 8,
          { align: "right" }
        );
      }

      doc.save(
        `Rental_${rental.rental_id}_${rental.patient_name || "Requisition"}.pdf`
      );
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const statusStyle = rental ? getStatusStyle(rental.status) : null;
  const accessoryList = rental ? getAccessoryList() : [];
  const photoUrls = rental ? getPhotoUrls() : [];

  const infoRow = (label, value, Icon = null) => (
    <div className="flex items-start justify-between gap-4 border-b border-[#F3EFFF] py-2.5 last:border-b-0">
      <div className="flex min-w-0 items-center gap-2">
        {Icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#5d2ed7]">
            <Icon size={13} strokeWidth={2} />
          </span>
        )}
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7BB5]">
          {label}
        </span>
      </div>
      <div className="max-w-[58%] text-right text-[11.5px] font-extrabold leading-5 text-[#22124D] break-words">
        {value ?? "—"}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[72vh] items-center justify-center bg-[#FAF8FF] px-4">
          <div className="w-full max-w-sm rounded-[24px] border border-[#E3D9FF] bg-white p-8 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EFFF] text-[#5d2ed7]">
              <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-[#D3C4FC] border-t-[#5d2ed7]" />
            </div>
            <h3 className="mt-4 text-[15px] font-extrabold text-[#22124D]">
              Loading Rental Record
            </h3>
            <p className="mt-1.5 text-[10.5px] font-medium text-[#8B7BB5]">
              Retrieving complete rental details...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !rental) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[72vh] items-center justify-center bg-[#FAF8FF] px-4">
          <div className="w-full max-w-md rounded-[24px] border border-rose-100 bg-white p-7 text-center shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <ShieldCheck size={23} />
            </div>
            <h3 className="mt-4 text-[16px] font-extrabold text-[#22124D]">
              Unable to load rental
            </h3>
            <p className="mt-2 text-[11px] font-medium text-rose-600">
              {error || "Rental data could not be loaded."}
            </p>
            <button
              type="button"
              onClick={() => navigate("/rental-master")}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[#E3D9FF] bg-white px-4 text-[11px] font-bold text-[#553E82] hover:bg-[#FAF8FF]"
            >
              <ArrowLeft size={14} />
              Back to Rental Master
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#FAF8FF]">
        <div className="mx-auto w-full max-w-[1480px] space-y-4 px-3 py-4 sm:px-5 lg:px-6">
          {/* HEADER */}
          <section className="relative overflow-hidden rounded-[24px] border border-[#E3D9FF] bg-white shadow-sm">
            <div className="relative flex flex-col gap-5 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/rental-master")}
                  className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D9FF] bg-white text-[#7F6EA6] hover:bg-[#F3EFFF] hover:text-[#5d2ed7]"
                >
                  <ArrowLeft size={18} />
                </button>

                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#8B7BB5]">
                    <span>Rental Master ID #{rental.rental_id}</span>
                    <span>•</span>
                    <span>
                      Created: {formatDateTime(rental.createdAt || rental.created_at)}
                    </span>
                    {rental.approval_status === "PENDING" && (
                      <>
                        <span>•</span>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold text-amber-800">
                          DEEMED REQUEST (PENDING APPROVAL)
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="text-[22px] font-extrabold tracking-tight text-[#22124D] sm:text-[26px]">
                    Rental Requisition #{rental.rental_id}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[10px] font-extrabold uppercase tracking-wider ${statusStyle.badge}`}
                >
                  <span className={`h-2 w-2 rounded-full ${statusStyle.dot}`} />
                  {statusStyle.label}
                </span>

                <button
                  type="button"
                  onClick={generatePDF}
                  disabled={isGeneratingPdf}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E3D9FF] bg-[#F3EFFF] px-4 text-[10.5px] font-extrabold text-[#5d2ed7] transition hover:bg-[#EAE2FF] disabled:opacity-60"
                >
                  {isGeneratingPdf ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#5d2ed7]/30 border-t-[#5d2ed7]" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download size={14} />
                      Download PDF
                    </>
                  )}
                </button>

                {isStaff && (
                  <button
                    type="button"
                    onClick={() => navigate(`/rental-edit/${rental.rental_id}`)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-4 text-[10.5px] font-extrabold text-white shadow-md transition hover:-translate-y-[1px]"
                  >
                    <Pencil size={14} />
                    Edit Requisition
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* TOP QUICK METRICS */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                icon: Wrench,
                label: "Equipment Model",
                value:
                  rental.device?.device_name || `Device ID #${rental.device_id}`,
              },
              {
                icon: Hash,
                label: "Serial Number",
                value: rental.serial_no || "Not Assigned",
              },
              {
                icon: UserRound,
                label: "Patient Name",
                value: rental.patient_name || "—",
              },
              {
                icon: CalendarDays,
                label: "Log In Date",
                value: formatDate(rental.login_date),
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-[17px] border border-[#E3D9FF] bg-white px-4 py-3 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EFFF] text-[#5d2ed7]">
                    <card.icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                      {card.label}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] font-extrabold text-[#22124D]">
                      {card.value}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* PRIMARY DATA GRID */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* 1. EQUIPMENT & CONFIG */}
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                  Equipment & Deal Configuration
                </span>
              </div>
              <div className="p-5">
                <div className="rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
                  <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                    Hardware Assigned
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[14px] font-extrabold text-[#22124D]">
                      {rental.device?.device_name || "Device Model"}
                    </p>
                    <span className="text-[11px] font-medium text-[#553E82]">
                      Serial:{" "}
                      <strong className="font-bold text-[#22124D]">
                        {rental.serial_no || "—"}
                      </strong>
                    </span>
                  </div>

                  {accessoryList.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {accessoryList.map((item, i) => (
                        <span
                          key={i}
                          className="rounded-lg border border-[#E3D9FF] bg-[#F3EFFF] px-2 py-0.5 text-[8.5px] font-bold text-[#5d2ed7]"
                        >
                          Accessory: {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                  {infoRow("Deal Type", rental.deal_type, Layers3)}
                  {infoRow("Unit Type", rental.unit_type, Package)}
                  {infoRow("Mode Type", rental.mode_type, CreditCard)}
                  {infoRow("Status", rental.status, CheckCircle2)}
                  {infoRow("Record Date", formatDate(rental.record_date), CalendarDays)}
                  {infoRow("Login Date", formatDate(rental.login_date), CalendarDays)}
                  {infoRow("Notify Date", formatDate(rental.notify_date), Clock3)}
                  {infoRow("Logout Date", formatDate(rental.login_out_date), CalendarDays)}
                  {infoRow("Recall Date", formatDate(rental.recall_date), Clock3)}
                </div>
              </div>
            </section>

            {/* 2. COMMERCIAL & FINANCIALS */}
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                  Commercial Breakdown
                </span>
                <span className="text-[9.5px] font-bold text-[#8B7BB5]">
                  Billing Mode: {rental.billing_type || "—"}
                </span>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    ["Rental Charge", rental.rental_charge],
                    ["Deposit / Advance", rental.deposit_advance],
                    ["Installation", rental.installation_charge],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3.5"
                    >
                      <div className="flex items-center gap-1.5 text-[#5d2ed7]">
                        <IndianRupee size={13} />
                        <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                          {label}
                        </span>
                      </div>
                      <p className="mt-2 text-[16px] font-extrabold text-[#22124D]">
                        ₹{formatCurrency(value)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-3">
                  {infoRow("Billing Cycle Type", rental.billing_type, CreditCard)}
                  {infoRow("Payment Mode", rental.mode_type, Layers3)}
                  {infoRow(
                    "Created At",
                    formatDateTime(rental.createdAt || rental.created_at),
                    Clock3
                  )}
                  {infoRow(
                    "Last Updated",
                    formatDateTime(rental.updatedAt || rental.updated_at),
                    Clock3
                  )}
                </div>
              </div>
            </section>

            {/* 3. CARE CENTER DETAILS */}
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                  Care Center & Clinical Info
                </span>
                <span className="text-[9.5px] font-bold text-[#8B7BB5]">
                  Center ID: {rental.care_center_id || "Direct"}
                </span>
              </div>
              <div className="p-5">
                <div className="mb-3 rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
                  <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                    Care Center Name
                  </p>
                  <p className="mt-0.5 text-[13.5px] font-extrabold text-[#22124D]">
                    {rental.careCenter?.carecenter_name ||
                      rental.care_center_name ||
                      "Direct / Independent Requisition"}
                  </p>
                  {infoRow("Bed No.", rental.care_bed_no, Building2)}
                </div>

                <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                  {infoRow("POC Contact", rental.mob_no, Phone)}
                  {infoRow("Alternative Contact", rental.alternative_mob_no, Phone)}
                  {infoRow("Doctor / POC", rental.care_poc_name, Stethoscope)}
                  {infoRow("Referral Source", rental.care_referal, UsersRound)}
                </div>

                <div className="mt-3 rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <MapPin size={13} className="text-[#5d2ed7]" />
                    <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                      Care Center Address
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold leading-5 text-[#553E82]">
                    {rental.care_address || "No clinical address recorded."}
                  </p>
                </div>
              </div>
            </section>

            {/* 4. PATIENT & DELIVERY */}
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                  Patient & Delivery Information
                </span>
                <span className="text-[9.5px] font-bold text-[#8B7BB5]">
                  {rental.patient_age
                    ? `${rental.patient_age} Years Old`
                    : "Age N/A"}
                </span>
              </div>
              <div className="p-5">
                <div className="mb-3 rounded-[16px] border border-[#E8DEFF] bg-[#FAF8FF] px-4 py-3">
                  <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                    Patient Full Name
                  </p>
                  <div className="mt-0.5 flex items-center justify-between">
                    <p className="text-[14px] font-extrabold text-[#22124D]">
                      {rental.patient_name || "—"}
                    </p>
                    {rental.patient_age && (
                      <span className="rounded-md border border-[#E3D9FF] bg-white px-2 py-0.5 text-[9px] font-bold text-[#7F6EA6]">
                        {rental.patient_age} Years
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                  {infoRow(
                    "Attendant Name",
                    rental.patient_attendant_name,
                    UsersRound
                  )}
                  {infoRow("Patient Contact", rental.patient_mob_no, Phone)}
                  {infoRow(
                    "Alt Patient Contact",
                    rental.patient_alternative_mob_no,
                    Phone
                  )}
                </div>

                <div className="mt-3 rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <MapPin size={13} className="text-[#5d2ed7]" />
                    <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                      Address
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold leading-5 text-[#553E82]">
                    {rental.patient_delivery_address ||
                      "No delivery address recorded."}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* NOTES & REMARKS (INTERNAL NOTES VISIBLE ON SCREEN FOR STAFF, HIDDEN IN PDF) */}
          {(rental.notes || (isStaff && rental.internal_notes)) && (
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                  Requisition Remarks & Internal Notes
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
                {rental.notes && (
                  <div className="rounded-[15px] border border-[#E8DEFF] bg-[#FAF8FF] p-4">
                    <p className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-[#8B7BB5]">
                      Transaction Notes (Customer Facing)
                    </p>
                    <p className="whitespace-pre-wrap text-[11px] font-medium leading-6 text-[#553E82]">
                      {rental.notes}
                    </p>
                  </div>
                )}
                {isStaff && rental.internal_notes && (
                  <div className="rounded-[15px] border border-amber-200/80 bg-amber-50/40 p-4">
                    <p className="mb-2 text-[9px] font-extrabold uppercase tracking-wider text-amber-800">
                      Internal Note (Private — Hidden from Client PDF)
                    </p>
                    <p className="whitespace-pre-wrap text-[11px] font-medium leading-6 text-[#22124D]">
                      {rental.internal_notes}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ASSET PHOTOS */}
          {photoUrls.length > 0 && (
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#5d2ed7]">
                    <Camera size={15} />
                  </span>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                    Asset Handover & Physical Evidence Photos
                  </span>
                </div>
                <span className="rounded-full border border-[#E3D9FF] bg-[#F3EFFF] px-2.5 py-1 text-[9px] font-extrabold text-[#5d2ed7]">
                  {photoUrls.length} File{photoUrls.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {photoUrls.map((photo, index) => {
                  const source = photo.startsWith("http")
                    ? photo
                    : `${API_BASE_URL}${photo}`;
                  return (
                    <a
                      key={index}
                      href={source}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative overflow-hidden rounded-[14px] border border-[#E3D9FF] bg-[#FAF8FF]"
                    >
                      <img
                        src={source}
                        alt={`Asset Document ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.03]"
                      />
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {/* LIVE COMMENTS SECTION (ALL ROLES - NO APPROVAL NEEDED) */}
          <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <MessageSquare size={15} className="text-[#5d2ed7]" />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                  Comments & Live Updates ({comments.length})
                </span>
              </div>
              <span className="text-[9.5px] font-bold text-[#8B7BB5]">
                Instant post · No Admin approval required
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="max-h-72 space-y-2.5 overflow-y-auto">
                {comments.length === 0 ? (
                  <p className="py-4 text-center text-xs font-medium text-[#7F6EA6]">
                    No comments yet. Post an update below.
                  </p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.comment_id}
                      className="rounded-[14px] border border-[#E8DEFF] bg-[#FAF8FF] p-3.5"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#22124D]">
                            {c.user_name}
                          </span>
                          <span className="rounded bg-[#F3EFFF] px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase text-[#5d2ed7]">
                            {c.user_role}
                          </span>
                        </div>
                        <span className="font-mono text-[#8B7BB5]">
                          {formatDateTime(c.created_at)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-medium leading-5 text-[#553E82]">
                        {c.comment_text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handlePostComment} className="flex gap-2.5">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment (recorded immediately & notifies team)..."
                  className="h-11 flex-1 rounded-xl border border-[#E3D9FF] bg-[#FAF8FF] px-4 text-xs font-semibold text-[#22124D] outline-none transition focus:border-[#5d2ed7] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isPostingComment || !commentText.trim()}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-5 text-xs font-extrabold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
                >
                  <Send size={14} />
                  {isPostingComment ? "Posting..." : "Post Comment"}
                </button>
              </form>
            </div>
          </section>

          {/* HISTORY TRAIL (CHAIN OF REQUESTS) */}
          {isStaff && (
            <section className="overflow-hidden rounded-[20px] border border-[#E3D9FF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <History size={15} className="text-[#5d2ed7]" />
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                    History Trail · Chain of Requests ({historyTrail.length})
                  </span>
                </div>
                <span className="text-[9.5px] font-bold text-[#8B7BB5]">
                  Click "View Changes" to inspect field modifications
                </span>
              </div>

              {historyTrail.length === 0 ? (
                <p className="p-5 text-center text-xs text-[#7F6EA6]">
                  No revision history recorded for this requisition yet.
                </p>
              ) : (
                <div className="divide-y divide-[#F3EFFF] p-5">
                  {historyTrail.map((item) => (
                    <div
                      key={item.request_id}
                      className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#F3EFFF] px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#5d2ed7]">
                            {item.action_type}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                              item.status === "APPROVED"
                                ? "bg-emerald-50 text-emerald-700"
                                : item.status === "REJECTED"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="font-mono text-[10px] text-[#8B7BB5]">
                            {formatDateTime(item.created_at)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-extrabold text-[#22124D]">
                          Changes By: {item.requested_by_name}{" "}
                          <span className="font-semibold text-[#7F6EA6]">
                            ({item.requested_by_role})
                          </span>
                        </p>
                        {item.reviewed_by_name && (
                          <p className="mt-0.5 text-[10px] font-medium text-[#8B7BB5]">
                            Reviewed by {item.reviewed_by_name}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setDetailModalItem(item)}
                        className="inline-flex h-9 items-center gap-1.5 self-start rounded-xl border border-[#E3D9FF] bg-[#FAF8FF] px-3.5 text-[10.5px] font-extrabold text-[#5d2ed7] transition hover:bg-[#F3EFFF] sm:self-auto"
                      >
                        <Eye size={13} />
                        Changes By Detail ({(item.changes_diff || []).length})
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* BOTTOM ACTIONS BAR */}
          <div className="flex flex-col gap-3 rounded-[18px] border border-[#E3D9FF] bg-white px-4 py-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-3">
              <span className="hidden h-9 w-9 items-center justify-center rounded-xl bg-[#F3EFFF] text-[#5d2ed7] sm:flex">
                <CheckCircle2 size={17} />
              </span>
              <div>
                <p className="text-[10.5px] font-extrabold text-[#22124D]">
                  All rental model attributes are loaded and up-to-date
                </p>
                <p className="mt-0.5 text-[9px] text-[#8B7BB5]">
                  Requisition ID #{rental.rental_id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/rental-master")}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-[#E3D9FF] bg-white px-4 text-[11px] font-bold text-[#553E82] hover:bg-[#FAF8FF] sm:flex-none"
              >
                <ArrowLeft size={14} />
                Back to Master
              </button>

              <button
                type="button"
                onClick={generatePDF}
                disabled={isGeneratingPdf}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E3D9FF] bg-[#F3EFFF] px-4 text-[11px] font-extrabold text-[#5d2ed7] hover:bg-[#EAE2FF] disabled:opacity-60"
              >
                <Download size={14} />
                Download PDF
              </button>

              {isStaff && (
                <button
                  type="button"
                  onClick={() => navigate(`/rental-edit/${rental.rental_id}`)}
                  className="flex h-10 flex-[1.3] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-5 text-[11px] font-extrabold text-white shadow-md sm:flex-none"
                >
                  <Pencil size={14} />
                  Edit Record
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CHANGES BY DETAIL MODAL */}
      {detailModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#22124D]/55 backdrop-blur-[2px]"
            onClick={() => setDetailModalItem(null)}
          />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-hidden rounded-[22px] border border-white/30 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#250F61] via-[#421E9F] to-[#5d2ed7] px-5 py-4 text-white">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-purple-200">
                  Revision Details · Request #{detailModalItem.request_id}
                </p>
                <h3 className="mt-0.5 text-sm font-extrabold">
                  Changes By: {detailModalItem.requested_by_name} (
                  {detailModalItem.requested_by_role})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalItem(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X size={15} />
              </button>
            </div>

            <div className="max-h-[62vh] space-y-2.5 overflow-y-auto p-5">
              {(detailModalItem.changes_diff || []).length === 0 ? (
                <p className="py-6 text-center text-xs text-[#7F6EA6]">
                  No field changes recorded in this entry.
                </p>
              ) : (
                (detailModalItem.changes_diff || []).map((diff, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E3D9FF] bg-[#FAF8FF] p-3.5 text-xs"
                  >
                    <p className="font-extrabold text-[#5d2ed7]">
                      {diff.box_name}
                    </p>
                    <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                      <p className="text-[#553E82]">
                        Previous:{" "}
                        <span className="font-semibold text-rose-600">
                          {diff.old_value}
                        </span>
                      </p>
                      <p className="text-[#553E82]">
                        Updated:{" "}
                        <span className="font-semibold text-emerald-700">
                          {diff.new_value}
                        </span>
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#F3EFFF] bg-[#FAF8FF] px-5 py-3">
              <span className="text-[10px] font-medium text-[#7F6EA6]">
                {formatDateTime(detailModalItem.created_at)}
              </span>
              <button
                type="button"
                onClick={() => setDetailModalItem(null)}
                className="rounded-xl bg-[#5d2ed7] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#421E9F]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}