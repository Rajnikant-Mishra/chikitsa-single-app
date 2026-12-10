// import React, { useState, useEffect } from "react";
// import DashboardLayout from "../Admin/Layout";
// import {
//   Activity,
//   Building2,
//   Database,
//   Edit3,
//   Eye,
//   EyeOff,
//   MonitorCog,
//   Plus,
//   RefreshCw,
//   Save,
//   Trash2,
//   Truck,
//   UserRound,
//   X,
// } from "lucide-react";

// const getToken = () => localStorage.getItem("token");
// const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// const INITIAL_DEVICE_STATE = {
//   device_id: "",
//   device_name: "",
//   status: "active",
//   accessories: [{ accessory_name: "" }],
// };

// const INITIAL_CARE_STATE = {
//   carecenter_id: "",
//   carecenter_name: "",
//   address: "",
//   mobile_number: "",
//   alternative_mobile_number: "",
//   password: "",
//   status: "active",
// };

// const INITIAL_REFERENCE_STATE = {
//   reference_id: "",
//   doctor_name: "",
//   specialist: "",
//   mobile_number: "",
//   alternative_number: "",
//   hospital_name: "",
//   password: "",
//   status: "active",
// };

// const INITIAL_DELIVERY_STATE = {
//   delivery_executive_id: "",
//   delivery_name: "",
//   mobile_number: "",
//   password: "",
//   status: "active",
// };

// const TABS = [
//   { id: "device", label: "Devices", icon: MonitorCog },
//   { id: "care", label: "Care Centers", icon: Building2 },
//   { id: "reference", label: "References", icon: UserRound },
//   { id: "delivery", label: "Delivery Execs", icon: Truck },
// ];

// export default function App() {
//   const [activeTab, setActiveTab] = useState("device");
//   const [assets, setAssets] = useState([]);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [errorMsg, setErrorMsg] = useState(null);
//   const [showPassword, setShowPassword] = useState(false);

//   const [deviceForm, setDeviceForm] = useState(INITIAL_DEVICE_STATE);
//   const [careForm, setCareForm] = useState(INITIAL_CARE_STATE);
//   const [referenceForm, setReferenceForm] = useState(INITIAL_REFERENCE_STATE);
//   const [deliveryForm, setDeliveryForm] = useState(INITIAL_DELIVERY_STATE);

//   // ---------- helpers ----------
//   const getModuleConfig = (tab) => {
//     switch (tab) {
//       case "device":
//         return { endpoint: `${BASE_URL}/api/devices`, idKey: "device_id" };
//       case "care":
//         return {
//           endpoint: `${BASE_URL}/api/carecenters`,
//           idKey: "carecenter_id",
//         };
//       case "reference":
//         return {
//           endpoint: `${BASE_URL}/api/references`,
//           idKey: "reference_id",
//         };
//       case "delivery":
//         return {
//           endpoint: `${BASE_URL}/api/delivery-executives`,
//           idKey: "delivery_executive_id",
//         };
//       default:
//         return { endpoint: `${BASE_URL}/api/devices`, idKey: "device_id" };
//     }
//   };

//   const getRequestHeaders = () => {
//     const token = getToken();
//     return {
//       "Content-Type": "application/json",
//       ...(token && { Authorization: `Bearer ${token}` }),
//     };
//   };

//   const safeJson = async (res) => {
//     const text = await res.text();
//     if (!text) return null;
//     try {
//       return JSON.parse(text);
//     } catch {
//       console.warn("Non-JSON response:", text.slice(0, 200));
//       return null;
//     }
//   };

//   const handleApiError = (res, fallbackMessage) => {
//     if (res.status === 401) {
//       localStorage.removeItem("token");
//       throw new Error(
//         "Session expired. Please log back into your admin portal.",
//       );
//     }
//     throw new Error(fallbackMessage);
//   };

//   // ---------- form helpers ----------
//   const getCurrentForm = () => {
//     switch (activeTab) {
//       case "device":
//         return deviceForm;
//       case "care":
//         return careForm;
//       case "reference":
//         return referenceForm;
//       case "delivery":
//         return deliveryForm;
//       default:
//         return deviceForm;
//     }
//   };

//   const resetCurrentForm = () => {
//     setShowPassword(false);
//     switch (activeTab) {
//       case "device":
//         setDeviceForm(INITIAL_DEVICE_STATE);
//         break;
//       case "care":
//         setCareForm(INITIAL_CARE_STATE);
//         break;
//       case "reference":
//         setReferenceForm(INITIAL_REFERENCE_STATE);
//         break;
//       case "delivery":
//         setDeliveryForm(INITIAL_DELIVERY_STATE);
//         break;
//       default:
//         break;
//     }
//   };

//   // ---------- accessory row helpers ----------
//   const addAccessoryRow = () => {
//     setDeviceForm((prev) => ({
//       ...prev,
//       accessories: [...(prev.accessories || []), { accessory_name: "" }],
//     }));
//   };

//   const updateAccessoryRow = (index, value) => {
//     setDeviceForm((prev) => ({
//       ...prev,
//       accessories: (prev.accessories || []).map((accessory, rowIndex) =>
//         rowIndex === index ? { accessory_name: value } : accessory
//       ),
//     }));
//   };

//   const removeAccessoryRow = (index) => {
//     setDeviceForm((prev) => {
//       const rows = prev.accessories || [];
//       if (rows.length <= 1) {
//         return {
//           ...prev,
//           accessories: [{ accessory_name: "" }],
//         };
//       }
//       return {
//         ...prev,
//         accessories: rows.filter((_, rowIndex) => rowIndex !== index),
//       };
//     });
//   };

//   // ---------- API ----------
//   const fetchAssets = async () => {
//     try {
//       setIsLoading(true);
//       setErrorMsg(null);
//       const { endpoint } = getModuleConfig(activeTab);

//       const res = await fetch(endpoint, { headers: getRequestHeaders() });

//       if (!res.ok) {
//         const errData = await safeJson(res);
//         handleApiError(
//           res,
//           errData?.message || `Failed to load ${activeTab} records.`,
//         );
//       }

//       const result = await safeJson(res);
//       const dataPayload = Array.isArray(result) ? result : (result?.data ?? []);
//       setAssets(dataPayload);
//     } catch (err) {
//       setErrorMsg(err.message);
//       setAssets([]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchAssets();
//   }, [activeTab]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (isSubmitting) return;

//     const { endpoint, idKey } = getModuleConfig(activeTab);
//     const currentForm = getCurrentForm();
//     const targetId = currentForm[idKey];
//     const isEditMode = !!targetId;

//     const url = isEditMode ? `${endpoint}/${targetId}` : endpoint;
//     const method = isEditMode ? "PUT" : "POST";

//     const bodyPayload = { ...currentForm };
//     delete bodyPayload[idKey];

//     // ===== Device Accessories conversion =====
//     if (activeTab === "device") {
//       bodyPayload.accessories = (currentForm.accessories || [])
//         .map((acc) => String(acc.accessory_name || "").trim())
//         .filter(Boolean);
//     }

//     // ===== Password handling: In edit mode, do not send empty password =====
//     if (["care", "reference", "delivery"].includes(activeTab) && isEditMode) {
//       if (!bodyPayload.password || bodyPayload.password.trim() === "") {
//         delete bodyPayload.password;
//       }
//     }

//     try {
//       setIsSubmitting(true);
//       const res = await fetch(url, {
//         method,
//         headers: getRequestHeaders(),
//         body: JSON.stringify(bodyPayload),
//       });

//       const data = await safeJson(res);

//       if (!res.ok) {
//         handleApiError(
//           res,
//           data?.message || "Unable to modify configuration record.",
//         );
//       }

//       alert(
//         isEditMode
//           ? "Configuration record updated."
//           : "Record created successfully.",
//       );
//       handleCloseModal();
//       fetchAssets();
//     } catch (err) {
//       alert(`Operation failed: ${err.message}`);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm("Permanently delete this entry from ledger instance?"))
//       return;

//     const { endpoint } = getModuleConfig(activeTab);

//     try {
//       const res = await fetch(`${endpoint}/${id}`, {
//         method: "DELETE",
//         headers: getRequestHeaders(),
//       });

//       const data = await safeJson(res);

//       if (!res.ok) {
//         handleApiError(
//           res,
//           data?.message || "Failed to eliminate targeted entity node.",
//         );
//       }

//       alert("Entry removed successfully.");
//       fetchAssets();
//     } catch (err) {
//       alert(`Delete error: ${err.message}`);
//     }
//   };

//   // ---------- UI helpers ----------
//   const handleOpenModal = (item = null) => {
//     setShowPassword(false);
//     if (item) {
//       if (activeTab === "device") {
//         const accessoryRows =
//           Array.isArray(item.accessories) && item.accessories.length > 0
//             ? item.accessories.map((name) => ({
//                 accessory_name: typeof name === "string" ? name : "",
//               }))
//             : [{ accessory_name: "" }];

//         setDeviceForm({
//           ...item,
//           accessories: accessoryRows,
//         });
//       } else if (activeTab === "care") {
//         setCareForm({
//           ...item,
//           password: "", // Kept blank to avoid exposing existing password and trigger clean input
//         });
//       } else if (activeTab === "reference") {
//         setReferenceForm({
//           ...item,
//           password: "",
//         });
//       } else if (activeTab === "delivery") {
//         setDeliveryForm({
//           ...item,
//           password: "",
//         });
//       }
//     } else {
//       resetCurrentForm();
//     }
//     setIsModalOpen(true);
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     resetCurrentForm();
//   };

//   const availableCount = assets.filter((a) => a.status === "active").length;
//   const criticalCount = assets.filter((a) => a.status === "inactive").length;

//   const getStatusBadge = (status) => {
//     if (status === "inactive") {
//       return (
//         <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-rose-700">
//           <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
//           Inactive
//         </span>
//       );
//     }
//     return (
//       <span className="inline-flex items-center gap-2 rounded-full border border-[#E3D9FF] bg-[#F3EFFF] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#5d2ed7]">
//         <span className="relative flex h-1.5 w-1.5">
//           <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D3C4FC] opacity-75"></span>
//           <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#5d2ed7]"></span>
//         </span>
//         Active
//       </span>
//     );
//   };

//   const tabActions = {
//     device: { label: "Add Device", icon: MonitorCog },
//     care: { label: "Add Care Center", icon: Building2 },
//     reference: { label: "Add Reference", icon: UserRound },
//     delivery: { label: "Add Delivery Exec", icon: Truck },
//   };

//   const modalTitles = {
//     device: {
//       create: "Register Device Asset",
//       edit: "Modify Device Asset",
//     },
//     care: {
//       create: "Register Care Center",
//       edit: "Modify Care Center",
//     },
//     reference: {
//       create: "Link External Reference",
//       edit: "Modify Reference Record",
//     },
//     delivery: {
//       create: "Onboard Delivery Executive",
//       edit: "Modify Delivery Executive",
//     },
//   };

//   const isEditMode = () => {
//     const form = getCurrentForm();
//     const { idKey } = getModuleConfig(activeTab);
//     return !!form[idKey];
//   };

//   const inputClass =
//     "w-full rounded-[14px] border border-[#E3D9FF] bg-[#FAF8FF] px-4 py-3 text-sm font-semibold text-[#22124D] placeholder:font-medium placeholder:text-[#A697C7] outline-none transition-all duration-200 hover:border-[#D3C4FC] focus:border-[#5d2ed7] focus:bg-white focus:ring-4 focus:ring-[#5d2ed7]/[0.08]";
//   const labelClass =
//     "mb-2 block text-[10px] font-extrabold uppercase tracking-[0.11em] text-[#7F6EA6]";

//   const ActiveTabIcon =
//     TABS.find((tab) => tab.id === activeTab)?.icon || Database;
//   const ActiveActionIcon = tabActions[activeTab]?.icon || Plus;

//   return (
//     <DashboardLayout>
//       <div className="mx-auto w-full max-w-[1450px] space-y-6">
//         {/* ===== PREMIUM PAGE HEADER ===== */}
//         <section className="relative overflow-hidden rounded-[24px] border border-[#E3D9FF] bg-white shadow-[0_12px_35px_rgba(93,46,215,0.06)]">
//           <div className="pointer-events-none absolute inset-0">
//             <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#5d2ed7]/[0.06] blur-3xl" />
//             <div className="absolute -bottom-20 left-[28%] h-44 w-44 rounded-full bg-[#421E9F]/[0.035] blur-3xl" />
//           </div>

//           <div className="relative px-5 py-5 sm:px-6 lg:px-7">
//             <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
//               <div className="flex items-start gap-4">
//                 <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#421E9F] to-[#5d2ed7] text-white shadow-[0_10px_24px_rgba(93,46,215,0.22)] sm:flex">
//                   <Database size={22} strokeWidth={2.1} />
//                 </div>

//                 <div>
//                   <h1 className="text-[22px] font-extrabold tracking-[-0.025em] text-[#22124D] sm:text-[26px]">
//                     Equipment & Support Master
//                   </h1>
//                 </div>
//               </div>

//               <div className="flex flex-wrap items-center gap-2.5">
//                 <div className="flex items-center gap-2 rounded-[12px] border border-[#E3D9FF] bg-[#F3EFFF] px-3.5 py-2.5">
//                   <span className="relative flex h-2 w-2">
//                     <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D3C4FC] opacity-75" />
//                     <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5d2ed7]" />
//                   </span>
//                   <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#553E82]">
//                     Active
//                   </span>
//                   <span className="text-sm font-extrabold text-[#5d2ed7]">
//                     {availableCount}
//                   </span>
//                 </div>

//                 <div className="flex items-center gap-2 rounded-[12px] border border-rose-100 bg-rose-50/80 px-3.5 py-2.5">
//                   <span className="h-2 w-2 rounded-full bg-rose-400" />
//                   <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-rose-600">
//                     Inactive
//                   </span>
//                   <span className="text-sm font-extrabold text-rose-700">
//                     {criticalCount}
//                   </span>
//                 </div>

//                 <button
//                   onClick={() => handleOpenModal()}
//                   className="group ml-auto inline-flex min-h-[42px] items-center gap-2 rounded-[13px] bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_9px_22px_rgba(93,46,215,0.2)] transition-all duration-200 hover:-translate-y-[1px] hover:shadow-[0_12px_28px_rgba(93,46,215,0.26)] active:translate-y-0 sm:ml-0"
//                 >
//                   <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/12">
//                     <Plus size={15} strokeWidth={2.5} />
//                   </span>
//                   {tabActions[activeTab]?.label}
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* ===== PREMIUM MODULE TABS ===== */}
//           <div className="relative border-t border-[#F3EFFF] bg-[#FAF8FF] px-4 py-2.5 sm:px-6">
//             <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
//               {TABS.map((tab) => {
//                 const TabIcon = tab.icon;
//                 const selected = activeTab === tab.id;

//                 return (
//                   <button
//                     key={tab.id}
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`group flex shrink-0 items-center gap-2 rounded-[12px] px-3.5 py-2.5 text-[11px] font-bold transition-all duration-200 ${
//                       selected
//                         ? "bg-white text-[#5d2ed7] shadow-[0_4px_14px_rgba(93,46,215,0.08)] ring-1 ring-[#E3D9FF]"
//                         : "text-[#7F6EA6] hover:bg-white/70 hover:text-[#553E82]"
//                     }`}
//                   >
//                     <span
//                       className={`flex h-7 w-7 items-center justify-center rounded-[9px] transition-colors ${
//                         selected
//                           ? "bg-[#F3EFFF] text-[#5d2ed7]"
//                           : "bg-[#F1ECFD] text-[#9C8AC7] group-hover:text-[#5d2ed7]"
//                       }`}
//                     >
//                       <TabIcon size={14} strokeWidth={2} />
//                     </span>
//                     {tab.label}
//                     {selected && (
//                       <span className="h-1.5 w-1.5 rounded-full bg-[#5d2ed7]" />
//                     )}
//                   </button>
//                 );
//               })}
//             </div>
//           </div>
//         </section>

//         {/* ===== ERROR ===== */}
//         {errorMsg && (
//           <div className="flex items-center gap-3 rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-700 shadow-[0_6px_18px_rgba(190,24,93,0.05)]">
//             <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white text-rose-500 shadow-sm">
//               !
//             </div>
//             <span className="flex-1">{errorMsg}</span>
//             <button
//               onClick={() => setErrorMsg(null)}
//               className="flex h-8 w-8 items-center justify-center rounded-[10px] text-rose-400 transition hover:bg-white hover:text-rose-600"
//               aria-label="Dismiss error"
//             >
//               <X size={16} />
//             </button>
//           </div>
//         )}

//         {/* ===== PREMIUM TABLE CARD ===== */}
//         <section className="overflow-hidden rounded-[22px] border border-[#E3D9FF] bg-white shadow-[0_10px_30px_rgba(93,46,215,0.055)]">
//           <div className="flex flex-col gap-3 border-b border-[#F3EFFF] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
//             <div className="flex items-center gap-3">
//               <div className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#5d2ed7]">
//                 <ActiveTabIcon size={17} strokeWidth={2} />
//               </div>

//               <div>
//                 <p className="text-[11px] font-extrabold text-[#22124D]">
//                   {TABS.find((t) => t.id === activeTab)?.label}
//                 </p>
//                 <p className="mt-0.5 text-[9.5px] font-medium text-[#7F6EA6]">
//                   {assets.length} total record{assets.length === 1 ? "" : "s"}
//                 </p>
//               </div>
//             </div>

//             <button
//               onClick={fetchAssets}
//               disabled={isLoading}
//               className="inline-flex items-center gap-2 self-start rounded-[10px] border border-[#E3D9FF] bg-[#FAF8FF] px-3 py-2 text-[10px] font-bold text-[#553E82] transition hover:border-[#D3C4FC] hover:bg-[#F3EFFF] hover:text-[#5d2ed7] disabled:opacity-40 sm:self-auto"
//             >
//               <RefreshCw
//                 size={13}
//                 className={isLoading ? "animate-spin" : ""}
//               />
//               Refresh
//             </button>
//           </div>

//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[700px] border-collapse text-left">
//               <thead>
//                 <tr className="border-b border-[#F3EFFF] bg-[#FAF8FF] text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#7F6EA6]">
//                   {activeTab === "device" && (
//                     <>
//                       <th className="w-24 px-6 py-3.5">ID</th>
//                       <th className="px-6 py-3.5">Device Name</th>
//                       <th className="px-6 py-3.5">Accessories</th>
//                       <th className="w-32 px-6 py-3.5">Status</th>
//                     </>
//                   )}
//                   {activeTab === "care" && (
//                     <>
//                       <th className="px-6 py-3.5">Center Name</th>
//                       <th className="px-6 py-3.5">Address</th>
//                       <th className="px-6 py-3.5">Contact</th>
//                       <th className="px-6 py-3.5">Password</th>
//                       <th className="w-32 px-6 py-3.5">Status</th>
//                     </>
//                   )}
//                   {activeTab === "reference" && (
//                     <>
//                       <th className="px-6 py-3.5">Doctor / Specialist</th>
//                       <th className="px-6 py-3.5">Hospital</th>
//                       <th className="px-6 py-3.5">Contact</th>
//                       <th className="px-6 py-3.5">Password</th>
//                       <th className="w-32 px-6 py-3.5">Status</th>
//                     </>
//                   )}
//                   {activeTab === "delivery" && (
//                     <>
//                       <th className="px-6 py-3.5">Executive Name</th>
//                       <th className="px-6 py-3.5">Mobile</th>
//                       <th className="px-6 py-3.5">Password</th>
//                       <th className="w-32 px-6 py-3.5">Status</th>
//                     </>
//                   )}
//                   <th className="w-28 px-6 py-3.5 text-right">Actions</th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-[#F3EFFF]">
//                 {isLoading ? (
//                   <tr>
//                     <td colSpan={7} className="py-24 text-center">
//                       <div className="inline-flex flex-col items-center gap-3">
//                         <div className="h-9 w-9 rounded-full border-[3px] border-[#E8DEFF] border-t-[#5d2ed7] animate-spin" />
//                         <div>
//                           <p className="text-[12px] font-bold text-[#553E82]">
//                             Loading master records
//                           </p>
//                           <p className="mt-1 text-[10px] font-medium text-[#A697C7]">
//                             Syncing operational data…
//                           </p>
//                         </div>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : assets.length === 0 ? (
//                   <tr>
//                     <td colSpan={7} className="py-24 text-center">
//                       <div className="mx-auto flex max-w-xs flex-col items-center">
//                         <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[15px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#9C8AC7]">
//                           <Database size={21} />
//                         </div>
//                         <p className="text-[13px] font-extrabold text-[#22124D]">
//                           No records available
//                         </p>
//                         <p className="mt-1 text-[10.5px] leading-5 text-[#7F6EA6]">
//                           Create the first {TABS.find((t) => t.id === activeTab)?.label?.toLowerCase()} record to begin.
//                         </p>
//                         <button
//                           onClick={() => handleOpenModal()}
//                           className="mt-4 inline-flex items-center gap-1.5 rounded-[10px] bg-[#F3EFFF] px-3 py-2 text-[10px] font-extrabold text-[#5d2ed7] transition hover:bg-[#EAE2FF]"
//                         >
//                           <Plus size={13} />
//                           Create first entry
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : (
//                   assets.map((item, index) => {
//                     const idValue = item[getModuleConfig(activeTab).idKey];

//                     return (
//                       <tr
//                         key={idValue ?? `row-${index}`}
//                         className="group transition-colors duration-150 hover:bg-[#FAF8FF]"
//                       >
//                         {activeTab === "device" && (
//                           <>
//                             <td className="px-6 py-4">
//                               <span className="rounded-[7px] border border-[#E3D9FF] bg-[#FAF8FF] px-2 py-1 font-mono text-[10px] font-bold text-[#7F6EA6]">
//                                 #{item.device_id}
//                               </span>
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="flex items-center gap-3">
//                                 <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#F3EFFF] text-[#5d2ed7]">
//                                   <MonitorCog size={15} />
//                                 </span>
//                                 <span className="text-[12.5px] font-bold text-[#22124D]">
//                                   {item.device_name}
//                                 </span>
//                               </div>
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="flex flex-wrap gap-1.5">
//                                 {Array.isArray(item.accessories) && item.accessories.length > 0 ? (
//                                   item.accessories.map((acc, i) => (
//                                     <span
//                                       key={i}
//                                       className="inline-flex rounded-full border border-[#E8DEFF] bg-[#F3EFFF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5d2ed7]"
//                                     >
//                                       {typeof acc === "string" ? acc : acc?.accessory_name || "—"}
//                                     </span>
//                                   ))
//                                 ) : (
//                                   <span className="text-[11px] text-[#A697C7]">No accessories</span>
//                                 )}
//                               </div>
//                             </td>
//                             <td className="px-6 py-4">
//                               {getStatusBadge(item.status)}
//                             </td>
//                           </>
//                         )}

//                         {activeTab === "care" && (
//                           <>
//                             <td className="px-6 py-4">
//                               <div className="flex items-center gap-3">
//                                 <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#F3EFFF] text-[#5d2ed7]">
//                                   <Building2 size={15} />
//                                 </span>
//                                 <span className="text-[12.5px] font-bold text-[#22124D]">
//                                   {item.carecenter_name}
//                                 </span>
//                               </div>
//                             </td>
//                             <td className="max-w-[230px] px-6 py-4 text-[11.5px] font-medium text-[#553E82]">
//                               <span className="line-clamp-2">{item.address || "—"}</span>
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="space-y-0.5 font-mono text-[10.5px] font-semibold text-[#553E82]">
//                                 <div>{item.mobile_number || "—"}</div>
//                                 {item.alternative_mobile_number && (
//                                   <div className="text-[#A697C7]">
//                                     {item.alternative_mobile_number}
//                                   </div>
//                                 )}
//                               </div>
//                             </td>
//                             <td className="px-6 py-4">
//                               <span className="rounded-[7px] border border-[#E3D9FF] bg-[#FAF8FF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#5d2ed7]">
//                                 {item.password || "—"}
//                               </span>
//                             </td>
//                             <td className="px-6 py-4">
//                               {getStatusBadge(item.status)}
//                             </td>
//                           </>
//                         )}

//                         {activeTab === "reference" && (
//                           <>
//                             <td className="px-6 py-4">
//                               <div className="flex items-start gap-3">
//                                 <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#FAF8FF] text-[#5d2ed7]">
//                                   <UserRound size={15} />
//                                 </span>
//                                 <div>
//                                   <p className="text-[12.5px] font-bold text-[#22124D]">
//                                     {item.doctor_name}
//                                   </p>
//                                   <p className="mt-0.5 text-[10px] font-medium text-[#7F6EA6]">
//                                     {item.specialist || "—"}
//                                   </p>
//                                 </div>
//                               </div>
//                             </td>
//                             <td className="px-6 py-4 text-[11.5px] font-semibold text-[#553E82]">
//                               {item.hospital_name || "—"}
//                             </td>
//                             <td className="px-6 py-4">
//                               <div className="space-y-0.5 font-mono text-[10.5px] font-semibold text-[#553E82]">
//                                 <div>{item.mobile_number || "—"}</div>
//                                 {item.alternative_number && (
//                                   <div className="text-[#A697C7]">
//                                     {item.alternative_number}
//                                   </div>
//                                 )}
//                               </div>
//                             </td>
//                             <td className="px-6 py-4">
//                               <span className="rounded-[7px] border border-[#E3D9FF] bg-[#FAF8FF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#5d2ed7]">
//                                 {item.password || "—"}
//                               </span>
//                             </td>
//                             <td className="px-6 py-4">
//                               {getStatusBadge(item.status)}
//                             </td>
//                           </>
//                         )}

//                         {activeTab === "delivery" && (
//                           <>
//                             <td className="px-6 py-4">
//                               <div className="flex items-center gap-3">
//                                 <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#F3EFFF] text-[#5d2ed7]">
//                                   <Truck size={15} />
//                                 </span>
//                                 <span className="text-[12.5px] font-bold text-[#22124D]">
//                                   {item.delivery_name}
//                                 </span>
//                               </div>
//                             </td>
//                             <td className="px-6 py-4 font-mono text-[10.5px] font-semibold text-[#553E82]">
//                               {item.mobile_number || "—"}
//                             </td>
//                             <td className="px-6 py-4">
//                               <span className="rounded-[7px] border border-[#E3D9FF] bg-[#FAF8FF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#5d2ed7]">
//                                 {item.password || "—"}
//                               </span>
//                             </td>
//                             <td className="px-6 py-4">
//                               {getStatusBadge(item.status)}
//                             </td>
//                           </>
//                         )}

//                         <td className="px-6 py-4 text-right">
//                           <div className="inline-flex items-center gap-1.5">
//                             <button
//                               type="button"
//                               onClick={() => handleOpenModal(item)}
//                               className="group/edit relative flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#5d2ed7] transition-all hover:border-[#D3C4FC] hover:bg-[#F3EFFF] hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#5d2ed7]/20"
//                               title="Edit record"
//                               aria-label="Edit record"
//                             >
//                               <Edit3 size={14} strokeWidth={2.1} />
//                             </button>

//                             <button
//                               type="button"
//                               onClick={() => handleDelete(idValue)}
//                               className="group/delete relative flex h-8 w-8 items-center justify-center rounded-[9px] border border-rose-100 bg-rose-50 text-rose-600 transition-all hover:border-rose-200 hover:bg-rose-100 hover:text-rose-700 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
//                               title="Delete record"
//                               aria-label="Delete record"
//                             >
//                               <Trash2 size={14} strokeWidth={2.1} />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     );
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </section>
//       </div>

//       {/* ===== PREMIUM MODAL ===== */}
//       {isModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-[#22124D]/55 backdrop-blur-[4px]"
//             onClick={handleCloseModal}
//           />

//           <div className="relative max-h-[92vh] w-full max-w-lg overflow-hidden rounded-[24px] border border-white/50 bg-white shadow-[0_30px_90px_rgba(37,15,97,0.28)] animate-in fade-in zoom-in-95 duration-150">
//             <div className="relative overflow-hidden bg-gradient-to-r from-[#250F61] via-[#421E9F] to-[#5d2ed7] px-6 py-5">
//               <div className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full border border-white/10" />
//               <div className="pointer-events-none absolute right-7 top-3 h-24 w-24 rounded-full border border-white/5" />

//               <div className="relative flex items-center justify-between gap-4">
//                 <div className="flex items-center gap-3">
//                   <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-white/10 bg-white/10 text-white">
//                     {isEditMode() ? (
//                       <Edit3 size={18} />
//                     ) : (
//                       <ActiveActionIcon size={18} />
//                     )}
//                   </div>

//                   <div>
//                     <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-purple-200/70">
//                       {isEditMode() ? "Edit Master Record" : "Create Master Record"}
//                     </p>
//                     <h3 className="mt-0.5 text-[17px] font-bold tracking-tight text-white">
//                       {isEditMode()
//                         ? modalTitles[activeTab]?.edit
//                         : modalTitles[activeTab]?.create}
//                     </h3>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleCloseModal}
//                   className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-white/10 bg-white/[0.08] text-white/70 transition hover:bg-white/[0.14] hover:text-white"
//                   aria-label="Close modal"
//                 >
//                   <X size={17} />
//                 </button>
//               </div>
//             </div>

//             <form
//               onSubmit={handleSubmit}
//               autoComplete="off"
//               className="max-h-[calc(92vh-84px)] space-y-5 overflow-y-auto bg-white p-6"
//             >
//               {/* Dummy hidden inputs to consume browser credentials autofill */}
//               <input type="text" name="fakeusernameremembered" className="hidden" tabIndex="-1" autoComplete="off" />
//               <input type="password" name="fakepasswordremembered" className="hidden" tabIndex="-1" autoComplete="new-password" />

//               {/* DEVICE */}
//               {activeTab === "device" && (
//                 <>
//                   <div>
//                     <label className={labelClass}>Device Model Name *</label>
//                     <input
//                       type="text"
//                       required
//                       value={deviceForm.device_name}
//                       onChange={(e) =>
//                         setDeviceForm({
//                           ...deviceForm,
//                           device_name: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                       placeholder="e.g. Oxygen Concentrator X1"
//                     />
//                   </div>

//                   <div className="rounded-[16px] border border-[#E3D9FF] bg-[#FAF8FF] p-4">
//                     <div className="mb-3 flex items-center justify-between gap-3">
//                       <div>
//                         <label className={labelClass}>Accessories</label>
//                         <p className="text-[10px] text-[#7F6EA6]">
//                           Optional – leave empty if none
//                         </p>
//                       </div>

//                       <button
//                         type="button"
//                         onClick={addAccessoryRow}
//                         className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-[#5d2ed7] px-3 py-2 text-[10px] font-extrabold text-white shadow-sm transition hover:bg-[#421E9F]"
//                         title="Add accessory"
//                         aria-label="Add accessory"
//                       >
//                         <Plus size={14} strokeWidth={2.5} />
//                       </button>
//                     </div>

//                     <div className="space-y-2.5">
//                       {(deviceForm.accessories || []).map((accessory, index) => (
//                         <div
//                           key={`accessory-row-${index}`}
//                           className="flex items-end gap-2 rounded-[12px] border border-[#E8DEFF] bg-white p-2.5"
//                         >
//                           <div className="min-w-0 flex-1">
//                             <label className={labelClass}>
//                               Accessory {index + 1}
//                             </label>
//                             <input
//                               type="text"
//                               value={accessory.accessory_name || ""}
//                               onChange={(e) =>
//                                 updateAccessoryRow(index, e.target.value)
//                               }
//                               className={inputClass}
//                               placeholder="e.g. Nasal Cannula"
//                             />
//                           </div>

//                           <button
//                             type="button"
//                             onClick={() => removeAccessoryRow(index)}
//                             className="flex h-[45px] w-[45px] shrink-0 items-center justify-center rounded-[11px] border border-rose-100 bg-rose-50 text-rose-600 transition hover:border-rose-200 hover:bg-rose-100"
//                             title="Remove accessory"
//                             aria-label={`Remove accessory ${index + 1}`}
//                           >
//                             <Trash2 size={15} strokeWidth={2.1} />
//                           </button>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   <div>
//                     <label className={labelClass}>Operational Status</label>
//                     <select
//                       value={deviceForm.status}
//                       onChange={(e) =>
//                         setDeviceForm({
//                           ...deviceForm,
//                           status: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                     >
//                       <option value="active">Active</option>
//                       <option value="inactive">Inactive</option>
//                     </select>
//                   </div>
//                 </>
//               )}

//               {/* CARE CENTER */}
//               {activeTab === "care" && (
//                 <>
//                   <div>
//                     <label className={labelClass}>Care Center Name *</label>
//                     <input
//                       type="text"
//                       required
//                       value={careForm.carecenter_name}
//                       onChange={(e) =>
//                         setCareForm({
//                           ...careForm,
//                           carecenter_name: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                       placeholder="e.g. Lifeline Central Medical"
//                     />
//                   </div>

//                   <div>
//                     <label className={labelClass}>Address *</label>
//                     <textarea
//                       required
//                       rows={3}
//                       value={careForm.address}
//                       onChange={(e) =>
//                         setCareForm({
//                           ...careForm,
//                           address: e.target.value,
//                         })
//                       }
//                       className={`${inputClass} resize-none`}
//                       placeholder="Full operational address"
//                     />
//                   </div>

//                   <div className="grid gap-4 sm:grid-cols-2">
//                     <div>
//                       <label className={labelClass}>Mobile *</label>
//                       <input
//                         type="text"
//                         required
//                         autoComplete="off"
//                         value={careForm.mobile_number}
//                         onChange={(e) =>
//                           setCareForm({
//                             ...careForm,
//                             mobile_number: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} font-mono`}
//                       />
//                     </div>

//                     <div>
//                       <label className={labelClass}>Alt Mobile</label>
//                       <input
//                         type="text"
//                         autoComplete="off"
//                         value={careForm.alternative_mobile_number || ""}
//                         onChange={(e) =>
//                           setCareForm({
//                             ...careForm,
//                             alternative_mobile_number: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} font-mono`}
//                       />
//                     </div>
//                   </div>

//                   {/* Password Input */}
//                   <div>
//                     <div className="flex items-center justify-between">
//                       <label className={labelClass}>
//                         Password {isEditMode() ? "(Leave blank to keep existing)" : "*"}
//                       </label>
//                     </div>
//                     <div className="relative">
//                       <input
//                         type={showPassword ? "text" : "password"}
//                         required={!isEditMode()}
//                         autoComplete="new-password"
//                         value={careForm.password || ""}
//                         onChange={(e) =>
//                           setCareForm({
//                             ...careForm,
//                             password: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} pr-11 font-mono`}
//                         placeholder={
//                           isEditMode()
//                             ? "•••••••• (Leave blank to keep)"
//                             : "Enter account password"
//                         }
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F6EA6] hover:text-[#5d2ed7] focus:outline-none transition-colors"
//                         aria-label={showPassword ? "Hide password" : "Show password"}
//                       >
//                         {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
//                       </button>
//                     </div>
//                   </div>

//                   <div>
//                     <label className={labelClass}>Status</label>
//                     <select
//                       value={careForm.status}
//                       onChange={(e) =>
//                         setCareForm({
//                           ...careForm,
//                           status: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                     >
//                       <option value="active">Active</option>
//                       <option value="inactive">Inactive</option>
//                     </select>
//                   </div>
//                 </>
//               )}

//               {/* REFERENCE */}
//               {activeTab === "reference" && (
//                 <>
//                   <div className="grid gap-4 sm:grid-cols-2">
//                     <div>
//                       <label className={labelClass}>Doctor Name *</label>
//                       <input
//                         type="text"
//                         required
//                         value={referenceForm.doctor_name}
//                         onChange={(e) =>
//                           setReferenceForm({
//                             ...referenceForm,
//                             doctor_name: e.target.value,
//                           })
//                         }
//                         className={inputClass}
//                       />
//                     </div>

//                     <div>
//                       <label className={labelClass}>Specialist *</label>
//                       <input
//                         type="text"
//                         required
//                         value={referenceForm.specialist}
//                         onChange={(e) =>
//                           setReferenceForm({
//                             ...referenceForm,
//                             specialist: e.target.value,
//                           })
//                         }
//                         className={inputClass}
//                         placeholder="e.g. Pulmonologist"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <label className={labelClass}>Hospital Name *</label>
//                     <input
//                       type="text"
//                       required
//                       value={referenceForm.hospital_name}
//                       onChange={(e) =>
//                         setReferenceForm({
//                           ...referenceForm,
//                           hospital_name: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                     />
//                   </div>

//                   <div className="grid gap-4 sm:grid-cols-2">
//                     <div>
//                       <label className={labelClass}>Mobile *</label>
//                       <input
//                         type="text"
//                         required
//                         autoComplete="off"
//                         value={referenceForm.mobile_number}
//                         onChange={(e) =>
//                           setReferenceForm({
//                             ...referenceForm,
//                             mobile_number: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} font-mono`}
//                       />
//                     </div>

//                     <div>
//                       <label className={labelClass}>Alt Number</label>
//                       <input
//                         type="text"
//                         autoComplete="off"
//                         value={referenceForm.alternative_number || ""}
//                         onChange={(e) =>
//                           setReferenceForm({
//                             ...referenceForm,
//                             alternative_number: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} font-mono`}
//                       />
//                     </div>
//                   </div>

//                   {/* Password Input */}
//                   <div>
//                     <div className="flex items-center justify-between">
//                       <label className={labelClass}>
//                         Password {isEditMode() ? "(Leave blank to keep existing)" : "*"}
//                       </label>
//                     </div>
//                     <div className="relative">
//                       <input
//                         type={showPassword ? "text" : "password"}
//                         required={!isEditMode()}
//                         autoComplete="new-password"
//                         value={referenceForm.password || ""}
//                         onChange={(e) =>
//                           setReferenceForm({
//                             ...referenceForm,
//                             password: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} pr-11 font-mono`}
//                         placeholder={
//                           isEditMode()
//                             ? "•••••••• (Leave blank to keep)"
//                             : "Enter account password"
//                         }
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F6EA6] hover:text-[#5d2ed7] focus:outline-none transition-colors"
//                         aria-label={showPassword ? "Hide password" : "Show password"}
//                       >
//                         {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
//                       </button>
//                     </div>
//                   </div>

//                   <div>
//                     <label className={labelClass}>Status</label>
//                     <select
//                       value={referenceForm.status}
//                       onChange={(e) =>
//                         setReferenceForm({
//                           ...referenceForm,
//                           status: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                     >
//                       <option value="active">Active</option>
//                       <option value="inactive">Inactive</option>
//                     </select>
//                   </div>
//                 </>
//               )}

//               {/* DELIVERY */}
//               {activeTab === "delivery" && (
//                 <>
//                   <div>
//                     <label className={labelClass}>Executive Name *</label>
//                     <input
//                       type="text"
//                       required
//                       value={deliveryForm.delivery_name}
//                       onChange={(e) =>
//                         setDeliveryForm({
//                           ...deliveryForm,
//                           delivery_name: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                       placeholder="Full legal name"
//                     />
//                   </div>

//                   <div>
//                     <label className={labelClass}>Mobile Number *</label>
//                     <input
//                       type="text"
//                       required
//                       autoComplete="off"
//                       value={deliveryForm.mobile_number}
//                       onChange={(e) =>
//                         setDeliveryForm({
//                           ...deliveryForm,
//                           mobile_number: e.target.value,
//                         })
//                       }
//                       className={`${inputClass} font-mono`}
//                       placeholder="+91 XXXXX XXXXX"
//                     />
//                   </div>

//                   {/* Password Input */}
//                   <div>
//                     <div className="flex items-center justify-between">
//                       <label className={labelClass}>
//                         Password {isEditMode() ? "(Leave blank to keep existing)" : "*"}
//                       </label>
//                     </div>
//                     <div className="relative">
//                       <input
//                         type={showPassword ? "text" : "password"}
//                         required={!isEditMode()}
//                         autoComplete="new-password"
//                         value={deliveryForm.password || ""}
//                         onChange={(e) =>
//                           setDeliveryForm({
//                             ...deliveryForm,
//                             password: e.target.value,
//                           })
//                         }
//                         className={`${inputClass} pr-11 font-mono`}
//                         placeholder={
//                           isEditMode()
//                             ? "•••••••• (Leave blank to keep)"
//                             : "Enter account password"
//                         }
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F6EA6] hover:text-[#5d2ed7] focus:outline-none transition-colors"
//                         aria-label={showPassword ? "Hide password" : "Show password"}
//                       >
//                         {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
//                       </button>
//                     </div>
//                   </div>

//                   <div>
//                     <label className={labelClass}>Status</label>
//                     <select
//                       value={deliveryForm.status}
//                       onChange={(e) =>
//                         setDeliveryForm({
//                           ...deliveryForm,
//                           status: e.target.value,
//                         })
//                       }
//                       className={inputClass}
//                     >
//                       <option value="active">Active</option>
//                       <option value="inactive">Inactive</option>
//                     </select>
//                   </div>
//                 </>
//               )}

//               <div className="flex items-center justify-end gap-2.5 border-t border-[#F3EFFF] pt-4">
//                 <button
//                   type="button"
//                   onClick={handleCloseModal}
//                   disabled={isSubmitting}
//                   className="rounded-[11px] border border-[#E3D9FF] bg-white px-4 py-2.5 text-[11px] font-bold text-[#553E82] transition hover:bg-[#FAF8FF] disabled:opacity-50"
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   disabled={isSubmitting}
//                   className="inline-flex min-w-[124px] items-center justify-center gap-2 rounded-[11px] bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-5 py-2.5 text-[11px] font-extrabold text-white shadow-[0_8px_20px_rgba(93,46,215,0.2)] transition hover:-translate-y-[1px] hover:shadow-[0_11px_24px_rgba(93,46,215,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   {isSubmitting ? (
//                     <>
//                       <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
//                       Saving…
//                     </>
//                   ) : (
//                     <>
//                       <Save size={14} />
//                       {isEditMode() ? "Update Entry" : "Save Entry"}
//                     </>
//                   )}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </DashboardLayout>
//   );
// }







import React, { useState, useEffect } from "react";
import DashboardLayout from "../Admin/Layout";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  MonitorCog,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Truck,
  UserRound,
  X,
} from "lucide-react";

const getToken = () => localStorage.getItem("token");
const getUserRole = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}").role || "admin";
  } catch {
    return "admin";
  }
};
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const INITIAL_DEVICE_STATE = {
  device_id: "",
  device_name: "",
  status: "active",
  accessories: [{ accessory_name: "" }],
};

const INITIAL_CARE_STATE = {
  carecenter_id: "",
  carecenter_name: "",
  address: "",
  incharge1_name: "",
  incharge1_designation: "",
  incharge1_mobile: "",
  incharge1_password: "",
  incharge2_name: "",
  incharge2_designation: "",
  incharge2_mobile: "",
  incharge2_password: "",
  internal_notes: "",
  status: "active",
};

const INITIAL_REFERENCE_STATE = {
  reference_id: "",
  doctor_name: "",
  specialist: "",
  mobile_number: "",
  alternative_number: "",
  hospital_name: "",
  password: "",
  internal_notes: "",
  status: "active",
};

const INITIAL_DELIVERY_STATE = {
  delivery_executive_id: "",
  delivery_name: "",
  mobile_number: "",
  password: "",
  status: "active",
};

const TABS = [
  { id: "device", label: "Devices", icon: MonitorCog },
  { id: "care", label: "Care Centers", icon: Building2 },
  { id: "reference", label: "References", icon: UserRound },
  { id: "delivery", label: "Delivery Execs", icon: Truck },
];

export default function InventoryList() {
  const [activeTab, setActiveTab] = useState("device");
  const [assets, setAssets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const [deviceForm, setDeviceForm] = useState(INITIAL_DEVICE_STATE);
  const [careForm, setCareForm] = useState(INITIAL_CARE_STATE);
  const [referenceForm, setReferenceForm] = useState(INITIAL_REFERENCE_STATE);
  const [deliveryForm, setDeliveryForm] = useState(INITIAL_DELIVERY_STATE);

  const isAdmin = getUserRole() === "admin";

  const getModuleConfig = (tab) => {
    switch (tab) {
      case "device":
        return { endpoint: `${BASE_URL}/api/devices`, idKey: "device_id" };
      case "care":
        return { endpoint: `${BASE_URL}/api/carecenters`, idKey: "carecenter_id" };
      case "reference":
        return { endpoint: `${BASE_URL}/api/references`, idKey: "reference_id" };
      case "delivery":
        return { endpoint: `${BASE_URL}/api/delivery-executives`, idKey: "delivery_executive_id" };
      default:
        return { endpoint: `${BASE_URL}/api/devices`, idKey: "device_id" };
    }
  };

  const getRequestHeaders = () => {
    const token = getToken();
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  };

  const safeJson = async (res) => {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const handleApiError = (res, fallbackMessage) => {
    if (res.status === 401) {
      localStorage.removeItem("token");
      throw new Error("Session expired. Please log back into your portal.");
    }
    throw new Error(fallbackMessage);
  };

  const getCurrentForm = () => {
    switch (activeTab) {
      case "device": return deviceForm;
      case "care": return careForm;
      case "reference": return referenceForm;
      case "delivery": return deliveryForm;
      default: return deviceForm;
    }
  };

  const resetCurrentForm = () => {
    setShowPassword(false);
    switch (activeTab) {
      case "device": setDeviceForm(INITIAL_DEVICE_STATE); break;
      case "care": setCareForm(INITIAL_CARE_STATE); break;
      case "reference": setReferenceForm(INITIAL_REFERENCE_STATE); break;
      case "delivery": setDeliveryForm(INITIAL_DELIVERY_STATE); break;
      default: break;
    }
  };

  // ---------- Accessory Row Helpers (Add, Update, Move Up/Down, Remove) ----------
  const addAccessoryRow = () => {
    setDeviceForm((prev) => ({
      ...prev,
      accessories: [...(prev.accessories || []), { accessory_name: "" }],
    }));
  };

  const updateAccessoryRow = (index, value) => {
    setDeviceForm((prev) => ({
      ...prev,
      accessories: (prev.accessories || []).map((acc, i) =>
        i === index ? { accessory_name: value } : acc
      ),
    }));
  };

  const moveAccessoryUp = (index) => {
    if (index === 0) return;
    setDeviceForm((prev) => {
      const rows = [...(prev.accessories || [])];
      [rows[index - 1], rows[index]] = [rows[index], rows[index - 1]];
      return { ...prev, accessories: rows };
    });
  };

  const moveAccessoryDown = (index) => {
    setDeviceForm((prev) => {
      const rows = [...(prev.accessories || [])];
      if (index >= rows.length - 1) return prev;
      [rows[index], rows[index + 1]] = [rows[index + 1], rows[index]];
      return { ...prev, accessories: rows };
    });
  };

  const removeAccessoryRow = (index) => {
    setDeviceForm((prev) => {
      const rows = prev.accessories || [];
      if (rows.length <= 1) {
        return { ...prev, accessories: [{ accessory_name: "" }] };
      }
      return {
        ...prev,
        accessories: rows.filter((_, i) => i !== index),
      };
    });
  };

  // ---------- API ----------
  const fetchAssets = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const { endpoint } = getModuleConfig(activeTab);
      const res = await fetch(endpoint, { headers: getRequestHeaders() });

      if (!res.ok) {
        const errData = await safeJson(res);
        handleApiError(res, errData?.message || `Failed to load ${activeTab} records.`);
      }

      const result = await safeJson(res);
      setAssets(Array.isArray(result) ? result : result?.data ?? []);
    } catch (err) {
      setErrorMsg(err.message);
      setAssets([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const { endpoint, idKey } = getModuleConfig(activeTab);
    const currentForm = getCurrentForm();
    const targetId = currentForm[idKey];
    const isEditMode = !!targetId;

    const url = isEditMode ? `${endpoint}/${targetId}` : endpoint;
    const method = isEditMode ? "PUT" : "POST";

    const bodyPayload = { ...currentForm };
    delete bodyPayload[idKey];

    if (activeTab === "device") {
      bodyPayload.accessories = (currentForm.accessories || [])
        .map((acc) => String(acc.accessory_name || "").trim())
        .filter(Boolean);
    }

    if (isEditMode) {
      if (activeTab === "care") {
        if (!bodyPayload.incharge1_password?.trim()) delete bodyPayload.incharge1_password;
        if (!bodyPayload.incharge2_password?.trim()) delete bodyPayload.incharge2_password;
      } else if (["reference", "delivery"].includes(activeTab)) {
        if (!bodyPayload.password?.trim()) delete bodyPayload.password;
      }
    }

    try {
      setIsSubmitting(true);
      const res = await fetch(url, {
        method,
        headers: getRequestHeaders(),
        body: JSON.stringify(bodyPayload),
      });

      const data = await safeJson(res);
      if (!res.ok) {
        handleApiError(res, data?.message || "Unable to save configuration record.");
      }

      alert(isEditMode ? "Configuration record updated." : "Record created successfully.");
      handleCloseModal();
      fetchAssets();
    } catch (err) {
      alert(`Operation failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this entry?")) return;
    const { endpoint } = getModuleConfig(activeTab);
    try {
      const res = await fetch(`${endpoint}/${id}`, {
        method: "DELETE",
        headers: getRequestHeaders(),
      });
      const data = await safeJson(res);
      if (!res.ok) handleApiError(res, data?.message || "Failed to delete entry.");
      alert("Entry removed successfully.");
      fetchAssets();
    } catch (err) {
      alert(`Delete error: ${err.message}`);
    }
  };

  const handleOpenModal = (item = null) => {
    setShowPassword(false);
    if (item) {
      if (activeTab === "device") {
        const accessoryRows =
          Array.isArray(item.accessories) && item.accessories.length > 0
            ? item.accessories.map((name) => ({
                accessory_name: typeof name === "string" ? name : "",
              }))
            : [{ accessory_name: "" }];
        setDeviceForm({ ...item, accessories: accessoryRows });
      } else if (activeTab === "care") {
        setCareForm({
          ...INITIAL_CARE_STATE,
          ...item,
          incharge1_name: item.incharge1_name || "",
          incharge1_designation: item.incharge1_designation || "",
          incharge1_mobile: item.incharge1_mobile || item.mobile_number || "",
          incharge1_password: "",
          incharge2_name: item.incharge2_name || "",
          incharge2_designation: item.incharge2_designation || "",
          incharge2_mobile: item.incharge2_mobile || "",
          incharge2_password: "",
          internal_notes: item.internal_notes || "",
        });
      } else if (activeTab === "reference") {
        setReferenceForm({
          ...INITIAL_REFERENCE_STATE,
          ...item,
          password: "",
          internal_notes: item.internal_notes || "",
        });
      } else if (activeTab === "delivery") {
        setDeliveryForm({ ...item, password: "" });
      }
    } else {
      resetCurrentForm();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetCurrentForm();
  };

  const availableCount = assets.filter((a) => a.status === "active").length;
  const criticalCount = assets.filter((a) => a.status === "inactive").length;

  const getStatusBadge = (status) => {
    if (status === "inactive") {
      return (
        <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-rose-700">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          Inactive
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-[#E3D9FF] bg-[#F3EFFF] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#5d2ed7]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#5d2ed7]" />
        Active
      </span>
    );
  };

  const tabActions = {
    device: { label: "Add Device", icon: MonitorCog },
    care: { label: "Add Care Center", icon: Building2 },
    reference: { label: "Add Reference", icon: UserRound },
    delivery: { label: "Add Delivery Exec", icon: Truck },
  };

  const modalTitles = {
    device: { create: "Register Device Asset", edit: "Modify Device Asset" },
    care: { create: "Register Care Center", edit: "Modify Care Center" },
    reference: { create: "Link External Reference", edit: "Modify Reference Record" },
    delivery: { create: "Onboard Delivery Executive", edit: "Modify Delivery Executive" },
  };

  const isEditMode = () => !!getCurrentForm()[getModuleConfig(activeTab).idKey];

  const inputClass =
    "w-full rounded-[14px] border border-[#E3D9FF] bg-[#FAF8FF] px-4 py-3 text-sm font-semibold text-[#22124D] placeholder:font-medium placeholder:text-[#A697C7] outline-none transition-all duration-200 hover:border-[#D3C4FC] focus:border-[#5d2ed7] focus:bg-white focus:ring-4 focus:ring-[#5d2ed7]/[0.08]";
  const labelClass =
    "mb-1.5 block text-[10px] font-extrabold uppercase tracking-[0.11em] text-[#7F6EA6]";

  const ActiveTabIcon = TABS.find((tab) => tab.id === activeTab)?.icon || Database;
  const ActiveActionIcon = tabActions[activeTab]?.icon || Plus;

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-[1450px] space-y-6">
        {/* HEADER */}
        <section className="relative overflow-hidden rounded-[24px] border border-[#E3D9FF] bg-white shadow-[0_12px_35px_rgba(93,46,215,0.06)]">
          <div className="relative px-5 py-5 sm:px-6 lg:px-7">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-start gap-4">
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#421E9F] to-[#5d2ed7] text-white shadow-[0_10px_24px_rgba(93,46,215,0.22)] sm:flex">
                  <Database size={22} strokeWidth={2.1} />
                </div>
                <div>
                  <h1 className="text-[22px] font-extrabold tracking-[-0.025em] text-[#22124D] sm:text-[26px]">
                    Equipment & Support Master
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-2 rounded-[12px] border border-[#E3D9FF] bg-[#F3EFFF] px-3.5 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#5d2ed7]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#553E82]">Active</span>
                  <span className="text-sm font-extrabold text-[#5d2ed7]">{availableCount}</span>
                </div>

                <div className="flex items-center gap-2 rounded-[12px] border border-rose-100 bg-rose-50/80 px-3.5 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-rose-600">Inactive</span>
                  <span className="text-sm font-extrabold text-rose-700">{criticalCount}</span>
                </div>

                <button
                  onClick={() => handleOpenModal()}
                  className="ml-auto inline-flex min-h-[42px] items-center gap-2 rounded-[13px] bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_9px_22px_rgba(93,46,215,0.2)] transition hover:-translate-y-[1px] sm:ml-0"
                >
                  <Plus size={15} strokeWidth={2.5} />
                  {tabActions[activeTab]?.label}
                </button>
              </div>
            </div>
          </div>

          {/* TABS */}
          <div className="relative border-t border-[#F3EFFF] bg-[#FAF8FF] px-4 py-2.5 sm:px-6">
            <div className="flex gap-1.5 overflow-x-auto">
              {TABS.map((tab) => {
                const TabIcon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-2 rounded-[12px] px-3.5 py-2.5 text-[11px] font-bold transition ${
                      selected
                        ? "bg-white text-[#5d2ed7] shadow-sm ring-1 ring-[#E3D9FF]"
                        : "text-[#7F6EA6] hover:bg-white/70 hover:text-[#553E82]"
                    }`}
                  >
                    <TabIcon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {errorMsg && (
          <div className="flex items-center gap-3 rounded-[16px] border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-700">
            <span className="flex-1">{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)}><X size={16} /></button>
          </div>
        )}

        {/* TABLE */}
        <section className="overflow-hidden rounded-[22px] border border-[#E3D9FF] bg-white shadow-[0_10px_30px_rgba(93,46,215,0.055)]">
          <div className="flex items-center justify-between border-b border-[#F3EFFF] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#5d2ed7]">
                <ActiveTabIcon size={17} />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-[#22124D]">
                  {TABS.find((t) => t.id === activeTab)?.label}
                </p>
                <p className="text-[9.5px] font-medium text-[#7F6EA6]">{assets.length} total records</p>
              </div>
            </div>
            <button
              onClick={fetchAssets}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#E3D9FF] bg-[#FAF8FF] px-3 py-2 text-[10px] font-bold text-[#553E82] hover:bg-[#F3EFFF] hover:text-[#5d2ed7]"
            >
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F3EFFF] bg-[#FAF8FF] text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#7F6EA6]">
                  {activeTab === "device" && (
                    <>
                      <th className="w-24 px-6 py-3.5">ID</th>
                      <th className="px-6 py-3.5">Device Name</th>
                      <th className="px-6 py-3.5">Accessories</th>
                      <th className="w-32 px-6 py-3.5">Status</th>
                    </>
                  )}
                  {activeTab === "care" && (
                    <>
                      <th className="px-6 py-3.5">Center Name & Address</th>
                      <th className="px-6 py-3.5">Incharge 1</th>
                      <th className="px-6 py-3.5">Incharge 2</th>
                      <th className="w-32 px-6 py-3.5">Status</th>
                    </>
                  )}
                  {activeTab === "reference" && (
                    <>
                      <th className="px-6 py-3.5">Doctor / Specialist</th>
                      <th className="px-6 py-3.5">Hospital</th>
                      <th className="px-6 py-3.5">Contact</th>
                      <th className="px-6 py-3.5">Password</th>
                      <th className="w-32 px-6 py-3.5">Status</th>
                    </>
                  )}
                  {activeTab === "delivery" && (
                    <>
                      <th className="px-6 py-3.5">Executive Name</th>
                      <th className="px-6 py-3.5">Mobile</th>
                      <th className="px-6 py-3.5">Password</th>
                      <th className="w-32 px-6 py-3.5">Status</th>
                    </>
                  )}
                  <th className="w-28 px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F3EFFF]">
                {isLoading ? (
                  <tr><td colSpan={6} className="py-16 text-center text-xs font-bold text-[#7F6EA6]">Loading records...</td></tr>
                ) : assets.length === 0 ? (
                  <tr><td colSpan={6} className="py-16 text-center text-xs font-bold text-[#7F6EA6]">No records available.</td></tr>
                ) : (
                  assets.map((item, index) => {
                    const idValue = item[getModuleConfig(activeTab).idKey];
                    return (
                      <tr key={idValue ?? index} className="hover:bg-[#FAF8FF]">
                        {activeTab === "device" && (
                          <>
                            <td className="px-6 py-4 font-mono text-[10px] font-bold text-[#7F6EA6]">#{item.device_id}</td>
                            <td className="px-6 py-4 text-[12.5px] font-bold text-[#22124D]">{item.device_name}</td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                {Array.isArray(item.accessories) && item.accessories.length > 0 ? (
                                  item.accessories.map((acc, i) => (
                                    <span key={i} className="rounded-full border border-[#E8DEFF] bg-[#F3EFFF] px-2.5 py-0.5 text-[10px] font-semibold text-[#5d2ed7]">
                                      {acc}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-[11px] text-[#A697C7]">No accessories</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                          </>
                        )}

                        {activeTab === "care" && (
                          <>
                            <td className="px-6 py-4">
                              <p className="text-[12.5px] font-bold text-[#22124D]">{item.carecenter_name}</p>
                              <p className="mt-0.5 line-clamp-1 text-[10.5px] text-[#7F6EA6]">{item.address}</p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-[11.5px] font-bold text-[#22124D]">
                                {item.incharge1_name || "—"} {item.incharge1_designation ? `(${item.incharge1_designation})` : ""}
                              </p>
                              <p className="font-mono text-[10.5px] text-[#5d2ed7]">{item.incharge1_mobile || item.mobile_number || "—"}</p>
                            </td>
                            <td className="px-6 py-4">
                              {item.incharge2_name || item.incharge2_mobile ? (
                                <>
                                  <p className="text-[11.5px] font-bold text-[#22124D]">
                                    {item.incharge2_name || "—"} {item.incharge2_designation ? `(${item.incharge2_designation})` : ""}
                                  </p>
                                  <p className="font-mono text-[10.5px] text-[#5d2ed7]">{item.incharge2_mobile}</p>
                                </>
                              ) : (
                                <span className="text-[10.5px] text-[#A697C7]">Not assigned</span>
                              )}
                            </td>
                            <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                          </>
                        )}

                        {activeTab === "reference" && (
                          <>
                            <td className="px-6 py-4">
                              <p className="text-[12.5px] font-bold text-[#22124D]">{item.doctor_name}</p>
                              <p className="text-[10px] text-[#7F6EA6]">{item.specialist}</p>
                            </td>
                            <td className="px-6 py-4 text-[11.5px] font-semibold text-[#553E82]">{item.hospital_name}</td>
                            <td className="px-6 py-4 font-mono text-[10.5px] font-semibold text-[#553E82]">
                              <div>{item.mobile_number}</div>
                              {item.alternative_number && <div className="text-[#A697C7]">{item.alternative_number}</div>}
                            </td>
                            <td className="px-6 py-4 font-mono text-[11px] font-semibold text-[#5d2ed7]">{item.password || "—"}</td>
                            <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                          </>
                        )}

                        {activeTab === "delivery" && (
                          <>
                            <td className="px-6 py-4 text-[12.5px] font-bold text-[#22124D]">{item.delivery_name}</td>
                            <td className="px-6 py-4 font-mono text-[10.5px] font-semibold text-[#553E82]">{item.mobile_number}</td>
                            <td className="px-6 py-4 font-mono text-[11px] font-semibold text-[#5d2ed7]">{item.password || "—"}</td>
                            <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                          </>
                        )}

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenModal(item)}
                              className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#5d2ed7] hover:bg-[#F3EFFF]"
                              title="Edit"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(idValue)}
                              className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#22124D]/55 backdrop-blur-[4px]" onClick={handleCloseModal} />
          <div className="relative max-h-[92vh] w-full max-w-xl overflow-hidden rounded-[24px] border border-white/50 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#250F61] via-[#421E9F] to-[#5d2ed7] px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <ActiveActionIcon size={18} />
                <h3 className="text-[17px] font-bold">
                  {isEditMode() ? modalTitles[activeTab]?.edit : modalTitles[activeTab]?.create}
                </h3>
              </div>
              <button type="button" onClick={handleCloseModal} className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20">
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="max-h-[calc(92vh-80px)] space-y-5 overflow-y-auto p-6">
              {/* DEVICE */}
              {activeTab === "device" && (
                <>
                  <div>
                    <label className={labelClass}>Device Model Name *</label>
                    <input
                      type="text"
                      required
                      value={deviceForm.device_name}
                      onChange={(e) => setDeviceForm({ ...deviceForm, device_name: e.target.value })}
                      className={inputClass}
                      placeholder="e.g. Oxygen Concentrator X1"
                    />
                  </div>

                  <div className="rounded-[16px] border border-[#E3D9FF] bg-[#FAF8FF] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <label className={labelClass}>Accessories (Toggle Up & Down)</label>
                        <p className="text-[10px] text-[#7F6EA6]">Reorder accessories using ↑ / ↓ arrows</p>
                      </div>
                      <button
                        type="button"
                        onClick={addAccessoryRow}
                        className="inline-flex h-8 items-center gap-1 rounded-[10px] bg-[#5d2ed7] px-3 text-[10px] font-extrabold text-white hover:bg-[#421E9F]"
                      >
                        <Plus size={14} /> Add
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {(deviceForm.accessories || []).map((accessory, index) => (
                        <div key={index} className="flex items-center gap-1.5 rounded-[12px] border border-[#E8DEFF] bg-white p-2">
                          <input
                            type="text"
                            value={accessory.accessory_name || ""}
                            onChange={(e) => updateAccessoryRow(index, e.target.value)}
                            className={inputClass}
                            placeholder={`Accessory ${index + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => moveAccessoryUp(index)}
                            disabled={index === 0}
                            className="flex h-[42px] w-[36px] shrink-0 items-center justify-center rounded-[10px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#5d2ed7] hover:bg-[#F3EFFF] disabled:opacity-35"
                            title="Move Up"
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveAccessoryDown(index)}
                            disabled={index === (deviceForm.accessories?.length || 1) - 1}
                            className="flex h-[42px] w-[36px] shrink-0 items-center justify-center rounded-[10px] border border-[#E3D9FF] bg-[#FAF8FF] text-[#5d2ed7] hover:bg-[#F3EFFF] disabled:opacity-35"
                            title="Move Down"
                          >
                            <ArrowDown size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeAccessoryRow(index)}
                            className="flex h-[42px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100"
                            title="Remove"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Operational Status</label>
                    <select
                      value={deviceForm.status}
                      onChange={(e) => setDeviceForm({ ...deviceForm, status: e.target.value })}
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              {/* CARE CENTER */}
              {activeTab === "care" && (
                <>
                  <div>
                    <label className={labelClass}>Care Center Name *</label>
                    <input
                      type="text"
                      required
                      value={careForm.carecenter_name}
                      onChange={(e) => setCareForm({ ...careForm, carecenter_name: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Address *</label>
                    <textarea
                      required
                      rows={2}
                      value={careForm.address}
                      onChange={(e) => setCareForm({ ...careForm, address: e.target.value })}
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  {/* INCHARGE 1 */}
                  <div className="space-y-3 rounded-[16px] border border-[#E3D9FF] bg-[#FAF8FF] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                        Incharge 1 (Login Account 1) *
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[10px] font-bold text-[#7F6EA6] hover:text-[#5d2ed7]"
                      >
                        {showPassword ? "Hide Passwords" : "Show Passwords"}
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Incharge Name *</label>
                        <input
                          type="text"
                          required
                          value={careForm.incharge1_name || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge1_name: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Designation</label>
                        <input
                          type="text"
                          value={careForm.incharge1_designation || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge1_designation: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Mb. No. *</label>
                        <input
                          type="text"
                          required
                          value={careForm.incharge1_mobile || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge1_mobile: e.target.value })}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Password {isEditMode() ? "(Blank = keep)" : "*"}
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          required={!isEditMode()}
                          value={careForm.incharge1_password || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge1_password: e.target.value })}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* INCHARGE 2 */}
                  <div className="space-y-3 rounded-[16px] border border-[#E3D9FF] bg-[#FAF8FF] p-4">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#5d2ed7]">
                      Incharge 2 (Login Account 2 — Optional)
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Incharge Name</label>
                        <input
                          type="text"
                          value={careForm.incharge2_name || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge2_name: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Designation</label>
                        <input
                          type="text"
                          value={careForm.incharge2_designation || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge2_designation: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Mb. No.</label>
                        <input
                          type="text"
                          value={careForm.incharge2_mobile || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge2_mobile: e.target.value })}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Password</label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={careForm.incharge2_password || ""}
                          onChange={(e) => setCareForm({ ...careForm, incharge2_password: e.target.value })}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  </div>

                  {isAdmin && (
                    <div>
                      <label className={labelClass}>Internal Note for ODCOM (Not visible to user)</label>
                      <textarea
                        rows={3}
                        value={careForm.internal_notes || ""}
                        onChange={(e) => setCareForm({ ...careForm, internal_notes: e.target.value })}
                        className={`${inputClass} resize-none`}
                        placeholder="Private ODCOM remarks..."
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Status</label>
                    <select
                      value={careForm.status}
                      onChange={(e) => setCareForm({ ...careForm, status: e.target.value })}
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              {/* REFERENCE */}
              {activeTab === "reference" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Doctor Name *</label>
                      <input
                        type="text"
                        required
                        value={referenceForm.doctor_name}
                        onChange={(e) => setReferenceForm({ ...referenceForm, doctor_name: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Specialist *</label>
                      <input
                        type="text"
                        required
                        value={referenceForm.specialist}
                        onChange={(e) => setReferenceForm({ ...referenceForm, specialist: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Hospital Name *</label>
                    <input
                      type="text"
                      required
                      value={referenceForm.hospital_name}
                      onChange={(e) => setReferenceForm({ ...referenceForm, hospital_name: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Mb. No. *</label>
                      <input
                        type="text"
                        required
                        value={referenceForm.mobile_number}
                        onChange={(e) => setReferenceForm({ ...referenceForm, mobile_number: e.target.value })}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Alternate Mb. No.</label>
                      <input
                        type="text"
                        value={referenceForm.alternative_number || ""}
                        onChange={(e) => setReferenceForm({ ...referenceForm, alternative_number: e.target.value })}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Password {isEditMode() ? "(Leave blank to keep existing)" : "*"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required={!isEditMode()}
                        value={referenceForm.password || ""}
                        onChange={(e) => setReferenceForm({ ...referenceForm, password: e.target.value })}
                        className={`${inputClass} pr-11 font-mono`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F6EA6]"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {isAdmin && (
                    <div>
                      <label className={labelClass}>Internal Note for ODCOM (Not visible to user)</label>
                      <textarea
                        rows={3}
                        value={referenceForm.internal_notes || ""}
                        onChange={(e) => setReferenceForm({ ...referenceForm, internal_notes: e.target.value })}
                        className={`${inputClass} resize-none`}
                        placeholder="Private ODCOM remarks..."
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Status</label>
                    <select
                      value={referenceForm.status}
                      onChange={(e) => setReferenceForm({ ...referenceForm, status: e.target.value })}
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              {/* DELIVERY */}
              {activeTab === "delivery" && (
                <>
                  <div>
                    <label className={labelClass}>Executive Name *</label>
                    <input
                      type="text"
                      required
                      value={deliveryForm.delivery_name}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, delivery_name: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Mobile Number *</label>
                    <input
                      type="text"
                      required
                      value={deliveryForm.mobile_number}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, mobile_number: e.target.value })}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Password {isEditMode() ? "(Leave blank to keep existing)" : "*"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required={!isEditMode()}
                        value={deliveryForm.password || ""}
                        onChange={(e) => setDeliveryForm({ ...deliveryForm, password: e.target.value })}
                        className={`${inputClass} pr-11 font-mono`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F6EA6]"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Status</label>
                    <select
                      value={deliveryForm.status}
                      onChange={(e) => setDeliveryForm({ ...deliveryForm, status: e.target.value })}
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-[#F3EFFF] pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isSubmitting}
                  className="rounded-[11px] border border-[#E3D9FF] bg-white px-4 py-2.5 text-[11px] font-bold text-[#553E82]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-w-[124px] items-center justify-center gap-2 rounded-[11px] bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-5 py-2.5 text-[11px] font-extrabold text-white"
                >
                  <Save size={14} />
                  {isSubmitting ? "Saving…" : isEditMode() ? "Update Entry" : "Save Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}