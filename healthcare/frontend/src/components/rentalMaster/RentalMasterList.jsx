// import React, {
//   useState,
//   useEffect,
//   useCallback,
//   useMemo,
//   useRef,
// } from "react";
// import DashboardLayout from "../Admin/Layout";
// import { useNavigate, Link } from "react-router-dom";
// import {
//   AlertTriangle,
//   Building2,
//   Calculator,
//   CalendarDays,
//   CheckCircle2,
//   ChevronLeft,
//   ChevronRight,
//   Clock3,
//   Package,
//   Pencil,
//   Plus,
//   RefreshCw,
//   RotateCcw,
//   Search,
//   Trash2,
//   UserRound,
//   X,
//   ArrowUpDown,
//   ArrowUp,
//   ArrowDown,
// } from "lucide-react";

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// const RENTAL_FILTER_STORAGE_KEY = "odcom_rental_master_filters_v3";

// const loadSavedRentalFilters = () => {
//   try {
//     return JSON.parse(
//       sessionStorage.getItem(RENTAL_FILTER_STORAGE_KEY) || "{}",
//     );
//   } catch {
//     return {};
//   }
// };

// export default function RentalMasterList({ onEdit, onView, onCreateNew }) {
//   const navigate = useNavigate();
//   const [rentals, setRentals] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [careCenters, setCareCenters] = useState([]);
//   const [devices, setDevices] = useState([]);

//   // Active selected row state for clicking equipment
//   const [selectedRentalId, setSelectedRentalId] = useState(null);

//   const savedFilters = useMemo(() => loadSavedRentalFilters(), []);

//   // Filter Panel States
//   const [searchTerm, setSearchTerm] = useState(savedFilters.searchTerm || "");
//   const [debouncedSearch, setDebouncedSearch] = useState(
//     savedFilters.searchTerm || "",
//   );
//   const [careCenterFilter, setCareCenterFilter] = useState(
//     savedFilters.careCenterFilter || "All",
//   );
//   const [deviceFilter, setDeviceFilter] = useState(
//     savedFilters.deviceFilter || "All",
//   );
//   const [dealTypeFilter, setDealTypeFilter] = useState(
//     savedFilters.dealTypeFilter || "All",
//   );
//   const [unitTypeFilter, setUnitTypeFilter] = useState(
//     savedFilters.unitTypeFilter || "All",
//   );
//   const [modeTypeFilter, setModeTypeFilter] = useState(
//     savedFilters.modeTypeFilter || "All",
//   );
//   const [statusFilter, setStatusFilter] = useState(
//     savedFilters.statusFilter || "All",
//   );

//   // Sorting States ('equipment', 'login_logout_date')
//   const [sortField, setSortField] = useState("login_logout_date");
//   const [sortDirection, setSortDirection] = useState("asc");

//   // Date Field Selection & Fixed 2-Date Range
//   const [selectedDateField, setSelectedDateField] = useState(
//     savedFilters.selectedDateField || "record_date",
//   );
//   const [recordDateFrom, setRecordDateFrom] = useState(
//     savedFilters.recordDateFrom || "",
//   );
//   const [recordDateTo, setRecordDateTo] = useState(
//     savedFilters.recordDateTo || "",
//   );

//   // Pagination
//   const [currentPage, setCurrentPage] = useState(
//     Number(savedFilters.currentPage) > 0 ? Number(savedFilters.currentPage) : 1,
//   );
//   const recordsPerPage = 10;
//   const hasInitializedFilters = useRef(false);

//   // Standalone rental-days calculator
//   const [calcModalOpen, setCalcModalOpen] = useState(false);
//   const [editLoginDate, setEditLoginDate] = useState("");
//   const [editLogoutDate, setEditLogoutDate] = useState("");

//   // Debounce search (300ms)
//   useEffect(() => {
//     const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
//     return () => clearTimeout(t);
//   }, [searchTerm]);

//   // Preserve filters/page
//   useEffect(() => {
//     sessionStorage.setItem(
//       RENTAL_FILTER_STORAGE_KEY,
//       JSON.stringify({
//         searchTerm,
//         careCenterFilter,
//         deviceFilter,
//         dealTypeFilter,
//         unitTypeFilter,
//         modeTypeFilter,
//         statusFilter,
//         selectedDateField,
//         recordDateFrom,
//         recordDateTo,
//         currentPage,
//       }),
//     );
//   }, [
//     searchTerm,
//     careCenterFilter,
//     deviceFilter,
//     dealTypeFilter,
//     unitTypeFilter,
//     modeTypeFilter,
//     statusFilter,
//     selectedDateField,
//     recordDateFrom,
//     recordDateTo,
//     currentPage,
//   ]);

//   // Fetch rentals with server-side filters
//   const fetchRentals = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = localStorage.getItem("token");
//       const params = new URLSearchParams();

//       if (debouncedSearch) params.set("search", debouncedSearch);
//       if (dealTypeFilter !== "All") params.set("deal_type", dealTypeFilter);
//       if (unitTypeFilter !== "All") params.set("unit_type", unitTypeFilter);
//       if (modeTypeFilter !== "All") params.set("mode_type", modeTypeFilter);
//       if (careCenterFilter !== "All") {
//         params.set("care_center_id", careCenterFilter);
//       }
//       if (deviceFilter !== "All") {
//         params.set("device_id", deviceFilter);
//       }

//       const query = params.toString();
//       const url = `${API_BASE_URL}/api/rentals${query ? `?${query}` : ""}`;

//       const res = await fetch(url, {
//         headers: { ...(token && { Authorization: `Bearer ${token}` }) },
//       });
//       const result = await res.json();
//       if (result.success) {
//         setRentals(result.data || []);
//       } else {
//         setRentals([]);
//       }
//     } catch (err) {
//       console.error("Error pulling master deployment matrix:", err);
//       setRentals([]);
//     } finally {
//       setLoading(false);
//     }
//   }, [
//     debouncedSearch,
//     dealTypeFilter,
//     unitTypeFilter,
//     modeTypeFilter,
//     careCenterFilter,
//     deviceFilter,
//   ]);

//   // Fetch Care Centers for dropdown
//   const fetchCareCenters = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       const res = await fetch(`${API_BASE_URL}/api/carecenters`, {
//         headers: { ...(token && { Authorization: `Bearer ${token}` }) },
//       });
//       const result = await res.json();
//       const items = Array.isArray(result) ? result : result.data || [];
//       const activeCenters = items.filter((c) => c.status === "active");
//       setCareCenters(activeCenters);
//     } catch (err) {
//       console.error("Failed fetching care center entities:", err);
//       setCareCenters([]);
//     }
//   };

//   // Fetch Devices for dropdown
//   const fetchDevices = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       const res = await fetch(`${API_BASE_URL}/api/devices`, {
//         headers: { ...(token && { Authorization: `Bearer ${token}` }) },
//       });
//       const result = await res.json();
//       const items = Array.isArray(result) ? result : result.data || [];
//       const activeDevices = items.filter((d) => d.status === "active");
//       setDevices(activeDevices);
//     } catch (err) {
//       console.error("Failed fetching device entities:", err);
//       setDevices([]);
//     }
//   };

//   useEffect(() => {
//     fetchCareCenters();
//     fetchDevices();
//   }, []);

//   useEffect(() => {
//     fetchRentals();
//   }, [fetchRentals]);

//   // Delete handler
//   const handleDeleteClick = async (e, rentalId) => {
//     e.stopPropagation();
//     const confirmDeletion = window.confirm(
//       "Are you absolutely sure you want to purge this asset rental log record? This action cannot be undone.",
//     );
//     if (!confirmDeletion) return;

//     try {
//       const token = localStorage.getItem("token");
//       const response = await fetch(`${API_BASE_URL}/api/rentals/${rentalId}`, {
//         method: "DELETE",
//         headers: {
//           ...(token && { Authorization: `Bearer ${token}` }),
//           "Content-Type": "application/json",
//         },
//       });

//       const result = await response.json();
//       if (!response.ok) {
//         throw new Error(
//           result.message ||
//             "Failed to drop target record entry from database schema.",
//         );
//       }

//       alert("Rental requisition record successfully dropped.");
//       setRentals((prev) => prev.filter((item) => item.rental_id !== rentalId));
//     } catch (error) {
//       console.error("Deletion lifecycle crash:", error);
//       alert(`Error processing request: ${error.message}`);
//     }
//   };

//   // Reset Filters
//   const handleReset = () => {
//     setSearchTerm("");
//     setDebouncedSearch("");
//     setCareCenterFilter("All");
//     setDeviceFilter("All");
//     setDealTypeFilter("All");
//     setUnitTypeFilter("All");
//     setModeTypeFilter("All");
//     setStatusFilter("All");
//     setSelectedDateField("record_date");
//     setRecordDateFrom("");
//     setRecordDateTo("");
//     setSortField(null);
//     setSortDirection("asc");
//     setCurrentPage(1);
//     setSelectedRentalId(null);
//     sessionStorage.removeItem(RENTAL_FILTER_STORAGE_KEY);
//   };

//   const handleSort = (field) => {
//     if (sortField === field) {
//       setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
//     } else {
//       setSortField(field);
//       setSortDirection("asc");
//     }
//   };

//   const calculateTotalDays = (loginDate, logoutDate, status) => {
//     if (!loginDate) return "0";

//     const start = new Date(loginDate);
//     const end = logoutDate ? new Date(logoutDate) : new Date();

//     start.setHours(0, 0, 0, 0);
//     end.setHours(0, 0, 0, 0);

//     const diffTime = Math.abs(end.getTime() - start.getTime());
//     const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

//     const isSameMonth =
//       start.getFullYear() === end.getFullYear() &&
//       start.getMonth() === end.getMonth();

//     const secondNumber = isSameMonth ? diffDays : end.getDate();

//     if (!logoutDate) {
//       const upperStatus = (status || "").toUpperCase();
//       if (
//         (upperStatus === "ACTIVE" ||
//           upperStatus === "RUNNING" ||
//           upperStatus === "DELIVERED" ||
//           upperStatus === "PENDING") &&
//         diffDays >= 30
//       ) {
//         return (
//           <div className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-700">
//             <AlertTriangle size={11} strokeWidth={2.2} />
//             {diffDays}/{secondNumber} · Due
//           </div>
//         );
//       }
//     }

//     return (
//       <span className="inline-flex rounded-md border border-[#E3D9FF] bg-[#FAF8FF] px-2 py-0.5 text-[10.5px] font-bold text-[#553E82]">
//         {diffDays}/{secondNumber}
//       </span>
//     );
//   };

//   const getDaysNumber = (loginDate, logoutDate) => {
//     if (!loginDate) return 0;
//     const start = new Date(loginDate);
//     const end = logoutDate ? new Date(logoutDate) : new Date();
//     start.setHours(0, 0, 0, 0);
//     end.setHours(0, 0, 0, 0);
//     const diffTime = Math.abs(end.getTime() - start.getTime());
//     return Math.round(diffTime / (1000 * 60 * 60 * 24));
//   };

//   const getSecondNumber = (loginDate, logoutDate) => {
//     if (!loginDate) return 0;
//     const start = new Date(loginDate);
//     const end = logoutDate ? new Date(logoutDate) : new Date();
//     start.setHours(0, 0, 0, 0);
//     end.setHours(0, 0, 0, 0);

//     const diffDays = getDaysNumber(loginDate, logoutDate);

//     const isSameMonth =
//       start.getFullYear() === end.getFullYear() &&
//       start.getMonth() === end.getMonth();

//     return isSameMonth ? diffDays : end.getDate();
//   };

//   const formatDisplayDate = (dateString) => {
//     if (!dateString) return "—";
//     if (dateString.includes("-") && dateString.split("-")[0].length === 4) {
//       const parts = dateString.split("-");
//       const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
//       if (!isNaN(dateObj)) {
//         return dateObj
//           .toLocaleDateString("en-GB", {
//             day: "2-digit",
//             month: "short",
//             year: "numeric",
//           })
//           .replace(/ /g, "-");
//       }
//     }
//     return dateString;
//   };

//   const openCalcModal = () => {
//     setEditLoginDate("");
//     setEditLogoutDate("");
//     setCalcModalOpen(true);
//   };

//   const closeCalcModal = () => {
//     setCalcModalOpen(false);
//     setEditLoginDate("");
//     setEditLogoutDate("");
//   };

//   const clearCalculator = () => {
//     setEditLoginDate("");
//     setEditLogoutDate("");
//   };

//   const uniqueDealTypes = [
//     ...new Set(rentals.map((r) => r.deal_type).filter(Boolean)),
//   ];
//   const uniqueUnitTypes = [
//     ...new Set(rentals.map((r) => r.unit_type).filter(Boolean)),
//   ];
//   const uniqueModeTypes = [
//     ...new Set(rentals.map((r) => r.mode_type).filter(Boolean)),
//   ];

//   const getDateOnly = (value) => {
//     if (!value) return "";
//     if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) {
//       return String(value).slice(0, 10);
//     }
//     const date = new Date(value);
//     if (Number.isNaN(date.getTime())) return "";
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const day = String(date.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   const filteredRentals = useMemo(() => {
//     let result = rentals.filter((rental) => {
//       const status = (rental.status || "").toUpperCase();

//       let matchesStatus = true;
//       if (statusFilter === "ACTIVE") {
//         matchesStatus = ["ACTIVE", "RUNNING", "DELIVERED"].includes(status);
//       } else if (statusFilter === "PENDING") {
//         matchesStatus = status === "PENDING";
//       } else if (statusFilter === "INACTIVE") {
//         matchesStatus = status === "INACTIVE";
//       } else if (statusFilter === "CLOSED") {
//         matchesStatus = ["CLOSE", "CLOSED", "COMPLETED"].includes(status);
//       } else if (statusFilter !== "All") {
//         matchesStatus = status === statusFilter;
//       }

//       if (!matchesStatus) return false;

//       // Dynamic date field inspection
//       let rawDateValue = "";
//       if (selectedDateField === "logout_date") {
//         rawDateValue = rental.login_out_date || rental.logout_date;
//       } else if (selectedDateField === "recall_date") {
//         rawDateValue = rental.recall_date;
//       } else if (selectedDateField === "login_date") {
//         rawDateValue = rental.login_date;
//       } else if (selectedDateField === "system_date") {
//         rawDateValue = rental.created_at || rental.system_date;
//       } else {
//         rawDateValue = rental.record_date;
//       }

//       const dateToCompare = getDateOnly(rawDateValue);

//       if (!recordDateFrom && !recordDateTo) return true;
//       if (!dateToCompare) return false;
//       if (recordDateFrom && dateToCompare < recordDateFrom) return false;
//       if (recordDateTo && dateToCompare > recordDateTo) return false;

//       return true;
//     });

//     // Apply Sorting
//     if (sortField) {
//       result = [...result].sort((a, b) => {
//         if (sortField === "equipment") {
//           const idA = Number(a.rental_id) || 0;
//           const idB = Number(b.rental_id) || 0;
//           return sortDirection === "asc" ? idA - idB : idB - idA;
//         }

//         if (sortField === "login_logout_date") {
//           const valA = (a.login_out_date || a.logout_date || "").trim();
//           const valB = (b.login_out_date || b.logout_date || "").trim();

//           const isBlankA =
//             !valA ||
//             valA.toUpperCase() === "N/A" ||
//             valA.toUpperCase() === "NULL";
//           const isBlankB =
//             !valB ||
//             valB.toUpperCase() === "N/A" ||
//             valB.toUpperCase() === "NULL";

//           if (sortDirection === "asc") {
//             if (isBlankA && !isBlankB) return -1;
//             if (!isBlankA && isBlankB) return 1;
//             if (isBlankA && isBlankB) return 0;
//             return new Date(valB).getTime() - new Date(valA).getTime();
//           } else {
//             if (isBlankA && !isBlankB) return 1;
//             if (!isBlankA && isBlankB) return -1;
//             if (isBlankA && isBlankB) return 0;
//             return new Date(valA).getTime() - new Date(valB).getTime();
//           }
//         }

//         return 0;
//       });
//     }

//     return result;
//   }, [
//     rentals,
//     statusFilter,
//     selectedDateField,
//     recordDateFrom,
//     recordDateTo,
//     sortField,
//     sortDirection,
//   ]);

//   const totalPages = Math.ceil(filteredRentals.length / recordsPerPage) || 1;
//   const indexOfLastRecord = currentPage * recordsPerPage;
//   const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
//   const currentRecords = filteredRentals.slice(
//     indexOfFirstRecord,
//     indexOfLastRecord,
//   );

//   useEffect(() => {
//     if (!hasInitializedFilters.current) {
//       hasInitializedFilters.current = true;
//       return;
//     }
//     setCurrentPage(1);
//   }, [
//     debouncedSearch,
//     careCenterFilter,
//     deviceFilter,
//     dealTypeFilter,
//     unitTypeFilter,
//     modeTypeFilter,
//     statusFilter,
//     selectedDateField,
//     recordDateFrom,
//     recordDateTo,
//     sortField,
//     sortDirection,
//   ]);

//   useEffect(() => {
//     if (!loading && currentPage > totalPages) {
//       setCurrentPage(totalPages);
//     }
//   }, [loading, currentPage, totalPages]);

//   // Color logic for the icon in the equipment column
//   const getEquipmentIconColor = (status = "PENDING") => {
//     const upper = status.toUpperCase();

//     if (["ACTIVE", "RUNNING", "DELIVERED"].includes(upper)) {
//       return {
//         boxClass: "border-[#E8DEFF] bg-[#F3EFFF] text-[#5d2ed7]",
//         dotPing: true,
//       };
//     }
//     if (upper === "INACTIVE") {
//       return {
//         boxClass: "border-rose-200 bg-rose-50 text-rose-600",
//         dotPing: false,
//       };
//     }
//     if (["CLOSE", "CLOSED", "COMPLETED"].includes(upper)) {
//       return {
//         boxClass: "border-slate-800 bg-slate-900 text-white",
//         dotPing: false,
//       };
//     }
//     return {
//       boxClass: "border-amber-200 bg-amber-50 text-amber-700",
//       dotPing: false,
//     };
//   };

//   const modalDays = getDaysNumber(editLoginDate, editLogoutDate);
//   const modalSecond = getSecondNumber(editLoginDate, editLogoutDate);

//   const hasRecordDateFilter = Boolean(recordDateFrom || recordDateTo);

//   const activeFilterCount =
//     [
//       careCenterFilter,
//       deviceFilter,
//       dealTypeFilter,
//       unitTypeFilter,
//       modeTypeFilter,
//       statusFilter,
//     ].filter((value) => value !== "All").length +
//     (searchTerm.trim() ? 1 : 0) +
//     (hasRecordDateFilter ? 1 : 0) +
//     (sortField ? 1 : 0);

//   const selectClass =
//     "h-9 w-full appearance-none rounded-lg border border-[#E3D9FF] bg-white px-2.5 text-[10.5px] font-bold text-[#553E82] outline-none transition hover:border-[#D3C4FC] focus:border-[#5d2ed7] focus:ring-2 focus:ring-[#5d2ed7]/[0.08] cursor-pointer";

//   return (
//     <DashboardLayout>
//       <div className="min-h-screen bg-[#FAF8FF] px-3 py-4 sm:px-5 lg:px-6">
//         <div className="mx-auto w-full max-w-[1540px] space-y-4">
//           {/* CONTROL CARD */}
//           <section className="relative overflow-hidden rounded-[18px] border border-[#E3D9FF] bg-white shadow-[0_8px_25px_rgba(93,46,215,0.05)]">
//             <div className="pointer-events-none absolute inset-0 overflow-hidden">
//               <div className="absolute -right-24 -top-28 h-64 w-64 rounded-full bg-[#5d2ed7]/[0.045] blur-3xl" />
//               <div className="absolute -bottom-24 left-[32%] h-48 w-48 rounded-full bg-[#421E9F]/[0.03] blur-3xl" />
//             </div>

//             <div className="relative z-10">
//               {/* HEADER */}
//               <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
//                 <div className="flex min-w-0 items-center gap-3">
//                   <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#421E9F] to-[#5d2ed7] text-white shadow-[0_8px_20px_rgba(93,46,215,0.2)]">
//                     <Package size={20} strokeWidth={2.1} />
//                   </div>

//                   <div className="min-w-0">
//                     <h1 className="text-[19px] font-extrabold tracking-[-0.03em] text-[#22124D] sm:text-[21px]">
//                       Rental Master
//                     </h1>
//                   </div>
//                 </div>

//                 {/* DATE SEARCH ROW: FIXED 2 DATES (FROM / TO) */}
//                 <div className="mt-2.5 flex flex-col gap-2 border-t border-[#F3EFFF] pt-2 sm:flex-row sm:items-center sm:justify-between">
//                   <div className="flex items-center gap-2">
//                     <select
//                       value={selectedDateField}
//                       onChange={(e) => setSelectedDateField(e.target.value)}
//                       className="h-8 rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-2 text-[9px] font-extrabold uppercase tracking-wider text-[#553E82] outline-none transition hover:border-[#D3C4FC] focus:border-[#5d2ed7]"
//                     >
//                       <option value="record_date">Record Date</option>
//                       <option value="login_date">Login Date</option>
//                       <option value="logout_date">Logout Date</option>
//                       <option value="recall_date">Recall Date</option>
//                       <option value="system_date">System Date</option>
//                     </select>
//                   </div>

//                   <div className="flex flex-wrap items-center gap-1.5">
//                     <div className="flex items-center gap-1.5">
//                       {/* From Date */}
//                       <div className="relative min-w-[130px]">
//                         <CalendarDays
//                           size={12}
//                           className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9C8AC7]"
//                         />
//                         <input
//                           type="date"
//                           value={recordDateFrom}
//                           max={recordDateTo || undefined}
//                           onChange={(e) => setRecordDateFrom(e.target.value)}
//                           className="h-8 w-full rounded-lg border border-[#E3D9FF] bg-white pl-7 pr-2 text-[9.5px] font-bold text-[#553E82] outline-none transition focus:border-[#5d2ed7]"
//                         />
//                       </div>

//                       <span className="text-[8.5px] font-bold text-[#7F6EA6]">
//                         to
//                       </span>

//                       {/* To Date */}
//                       <div className="relative min-w-[130px]">
//                         <CalendarDays
//                           size={12}
//                           className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9C8AC7]"
//                         />
//                         <input
//                           type="date"
//                           value={recordDateTo}
//                           min={recordDateFrom || undefined}
//                           onChange={(e) => setRecordDateTo(e.target.value)}
//                           className="h-8 w-full rounded-lg border border-[#E3D9FF] bg-white pl-7 pr-2 text-[9.5px] font-bold text-[#553E82] outline-none transition focus:border-[#5d2ed7]"
//                         />
//                       </div>
//                     </div>

//                     {/* Clear Button */}
//                     {hasRecordDateFilter && (
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setRecordDateFrom("");
//                           setRecordDateTo("");
//                         }}
//                         className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E3D9FF] bg-white px-2 text-[8.5px] font-bold text-[#7F6EA6] hover:text-[#5d2ed7]"
//                       >
//                         <X size={11} /> Clear
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* Right actions */}
//                 <div className="flex flex-wrap items-center gap-2">
//                   <button
//                     type="button"
//                     onClick={openCalcModal}
//                     className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E3D9FF] bg-[#F3EFFF] text-[#5d2ed7] shadow-sm transition hover:border-[#D3C4FC] hover:bg-[#EAE2FF]"
//                     title="Rental days calculator"
//                     aria-label="Open rental days calculator"
//                   >
//                     <Calculator size={15} strokeWidth={2.2} />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={fetchRentals}
//                     disabled={loading}
//                     className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E3D9FF] bg-white px-3 text-[10px] font-bold text-[#553E82] shadow-sm transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF] hover:text-[#5d2ed7] disabled:opacity-50"
//                     title="Refresh rental records"
//                   >
//                     <RefreshCw
//                       size={13}
//                       className={loading ? "animate-spin" : ""}
//                     />
//                     Refresh
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => navigate("/rental-requisition")}
//                     className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-4 text-[10px] font-extrabold text-white shadow-[0_6px_18px_rgba(93,46,215,0.2)] transition hover:brightness-105 active:scale-95"
//                   >
//                     <Plus size={14} strokeWidth={2.5} />
//                     Log New Requisition
//                   </button>
//                 </div>
//               </div>

//               {/* DIVIDER */}
//               <div className="mx-4 border-t border-[#F3EFFF] sm:mx-5" />

//               {/* MAIN FILTERS */}
//               <div className="px-4 py-3 sm:px-5">
//                 <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-[minmax(200px,1.5fr)_repeat(6,minmax(105px,1fr))_auto]">
//                   {/* Search */}
//                   <div className="relative">
//                     <Search
//                       size={14}
//                       className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9C8AC7]"
//                     />
//                     <input
//                       type="text"
//                       placeholder="Find rental records"
//                       value={searchTerm}
//                       onChange={(e) => setSearchTerm(e.target.value)}
//                       className="h-9 w-full rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] pl-8 pr-8 text-[10.5px] font-semibold text-[#22124D] outline-none transition placeholder:text-[#A697C7] hover:border-[#D3C4FC] focus:border-[#5d2ed7] focus:bg-white focus:ring-2 focus:ring-[#5d2ed7]/[0.08]"
//                     />
//                     {searchTerm && (
//                       <button
//                         type="button"
//                         onClick={() => setSearchTerm("")}
//                         className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-[#7F6EA6] hover:bg-[#F3EFFF] hover:text-[#5d2ed7]"
//                         aria-label="Clear search"
//                       >
//                         <X size={11} />
//                       </button>
//                     )}
//                   </div>

//                   {/* Care Center */}
//                   <select
//                     value={careCenterFilter}
//                     onChange={(e) => setCareCenterFilter(e.target.value)}
//                     className={selectClass}
//                   >
//                     <option value="All">Care Center · All</option>
//                     {careCenters.map((center) => (
//                       <option
//                         key={center.carecenter_id}
//                         value={String(center.carecenter_id)}
//                       >
//                         {center.carecenter_name}
//                       </option>
//                     ))}
//                   </select>

//                   {/* Device Type */}
//                   <select
//                     value={deviceFilter}
//                     onChange={(e) => setDeviceFilter(e.target.value)}
//                     className={selectClass}
//                   >
//                     <option value="All">Device · All</option>
//                     {devices.map((device) => (
//                       <option
//                         key={device.device_id}
//                         value={String(device.device_id)}
//                       >
//                         {device.device_name}
//                       </option>
//                     ))}
//                   </select>

//                   {/* Deal */}
//                   <select
//                     value={dealTypeFilter}
//                     onChange={(e) => setDealTypeFilter(e.target.value)}
//                     className={selectClass}
//                   >
//                     <option value="All">Deal · All</option>
//                     {uniqueDealTypes.map((type) => (
//                       <option key={type} value={type}>
//                         {type}
//                       </option>
//                     ))}
//                     {!uniqueDealTypes.includes("B2B") && (
//                       <option value="B2B">B2B</option>
//                     )}
//                     {!uniqueDealTypes.includes("B2C") && (
//                       <option value="B2C">B2C</option>
//                     )}
//                   </select>

//                   {/* Unit */}
//                   <select
//                     value={unitTypeFilter}
//                     onChange={(e) => setUnitTypeFilter(e.target.value)}
//                     className={selectClass}
//                   >
//                     <option value="All">Unit · All</option>
//                     {uniqueUnitTypes.map((type) => (
//                       <option key={type} value={type}>
//                         {type}
//                       </option>
//                     ))}
//                     {!uniqueUnitTypes.includes("BWF") && (
//                       <option value="BWF">BWF</option>
//                     )}
//                     {!uniqueUnitTypes.includes("ODCOM") && (
//                       <option value="ODCOM">ODCOM</option>
//                     )}
//                   </select>

//                   {/* Mode */}
//                   <select
//                     value={modeTypeFilter}
//                     onChange={(e) => setModeTypeFilter(e.target.value)}
//                     className={selectClass}
//                   >
//                     <option value="All">Mode · All</option>
//                     {uniqueModeTypes.map((type) => (
//                       <option key={type} value={type}>
//                         {type}
//                       </option>
//                     ))}
//                     {!uniqueModeTypes.includes("Prepaid") && (
//                       <option value="Prepaid">Prepaid</option>
//                     )}
//                     {!uniqueModeTypes.includes("Postpaid") && (
//                       <option value="Postpaid">Postpaid</option>
//                     )}
//                   </select>

//                   {/* Status */}
//                   <select
//                     value={statusFilter}
//                     onChange={(e) => setStatusFilter(e.target.value)}
//                     className={selectClass}
//                   >
//                     <option value="All">Status · All</option>
//                     <option value="ACTIVE">Active</option>
//                     <option value="INACTIVE">Inactive</option>
//                     <option value="PENDING">Pending</option>
//                     <option value="CLOSED">Closed</option>
//                   </select>

//                   {/* Reset */}
//                   <button
//                     type="button"
//                     onClick={handleReset}
//                     disabled={activeFilterCount === 0}
//                     className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#E3D9FF] bg-white px-2.5 text-[9.5px] font-bold text-[#7F6EA6] transition hover:bg-[#FAF8FF] hover:text-[#5d2ed7] disabled:opacity-40"
//                     title="Reset filters"
//                   >
//                     <RotateCcw size={12} />
//                     Reset
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </section>

//           {/* TABLE SECTION */}
//           <section className="overflow-hidden rounded-[16px] border border-[#E3D9FF] bg-white shadow-[0_6px_22px_rgba(93,46,215,0.04)]">
//             {loading ? (
//               <div className="flex flex-col items-center justify-center py-20">
//                 <RefreshCw size={18} className="animate-spin text-[#5d2ed7]" />
//                 <p className="mt-3 text-[11px] font-bold text-[#22124D]">
//                   Loading rental records…
//                 </p>
//               </div>
//             ) : filteredRentals.length === 0 ? (
//               <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
//                 <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E3D9FF] bg-[#FAF8FF] text-[#9C8AC7]">
//                   <Package size={18} />
//                 </div>
//                 <h3 className="mt-3 text-[13px] font-extrabold text-[#22124D]">
//                   No rental records found
//                 </h3>
//                 <p className="mt-1 max-w-sm text-[9.5px] text-[#7F6EA6]">
//                   Try modifying filter criteria or register a new requisition.
//                 </p>
//               </div>
//             ) : (
//               <>
//                 <div className="overflow-x-auto">
//                   <table className="w-full min-w-[950px] border-collapse text-left">
//                     <thead>
//                       <tr className="border-b border-[#F3EFFF] bg-[#FAF8FF] text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6]">
//                         <th className="px-4 py-2.5">
//                           <button
//                             type="button"
//                             onClick={() => handleSort("equipment")}
//                             className="inline-flex items-center gap-1 text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6] hover:text-[#5d2ed7]"
//                           >
//                             Equipment
//                             {sortField === "equipment" ? (
//                               sortDirection === "asc" ? (
//                                 <ArrowUp size={11} />
//                               ) : (
//                                 <ArrowDown size={11} />
//                               )
//                             ) : (
//                               <ArrowUpDown size={11} className="opacity-50" />
//                             )}
//                           </button>
//                         </th>

//                         {/* Combined Patient / Client & Care Center Column */}
//                         <th className="px-4 py-2.5">Patient / Client</th>
//                         <th className="px-3 py-2.5">Bed No.</th>

//                         {/* Single Combined Login / Logout Column */}
//                         <th className="px-3 py-2.5">
//                           <button
//                             type="button"
//                             onClick={() => handleSort("login_logout_date")}
//                             className="inline-flex items-center gap-1 text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6] hover:text-[#5d2ed7]"
//                             title="Sort by logout date (blank first, then newest to oldest)"
//                           >
//                             Login / Logout Date
//                             {sortField === "login_logout_date" ? (
//                               sortDirection === "asc" ? (
//                                 <ArrowUp size={11} />
//                               ) : (
//                                 <ArrowDown size={11} />
//                               )
//                             ) : (
//                               <ArrowUpDown size={11} className="opacity-50" />
//                             )}
//                           </button>
//                         </th>

//                         <th className="px-3 py-2.5">Rental Days</th>
//                         <th className="px-3 py-2.5 text-center">Actions</th>
//                       </tr>
//                     </thead>

//                     <tbody className="divide-y divide-[#F3EFFF]">
//                       {currentRecords.map((rental) => {
//                         const displayDeviceModel =
//                           rental.device?.device_name || "Equipment Asset";
//                         const careCenterName =
//                           rental.carecenter?.carecenter_name ||
//                           rental.care_center?.carecenter_name ||
//                           rental.careCenter?.carecenter_name;
//                         const careCenterAddress =
//                           rental.carecenter?.address ||
//                           rental.care_center?.address ||
//                           rental.careCenter?.address ||
//                           rental.care_address;

//                         const logoutDateVal =
//                           rental.login_out_date || rental.logout_date;

//                         const isSelected =
//                           selectedRentalId === rental.rental_id;
//                         const iconTheme = getEquipmentIconColor(rental.status);

//                         return (
//                           <tr
//                             key={rental.rental_id}
//                             onClick={() =>
//                               navigate(`/rental-view/${rental.rental_id}`)
//                             }
//                             className={`group cursor-pointer transition-colors ${
//                               isSelected
//                                 ? "bg-[#F0EBFF] ring-1 ring-inset ring-[#5d2ed7]"
//                                 : "bg-transparent hover:bg-[#FAF8FF]"
//                             }`}
//                           >
//                             {/* Equipment Column (Background removed, clean text presentation) */}
//                             <td className="px-4 py-2.5 align-middle">
//                               <div
//                                 className="flex items-center gap-2.5 cursor-pointer"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   setSelectedRentalId((prev) =>
//                                     prev === rental.rental_id
//                                       ? null
//                                       : rental.rental_id,
//                                   );
//                                 }}
//                               >
//                                 <div
//                                   className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${iconTheme.boxClass}`}
//                                 >
//                                   <Package size={14} />
//                                   {iconTheme.dotPing && (
//                                     <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
//                                       <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D3C4FC] opacity-75" />
//                                       <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5d2ed7]" />
//                                     </span>
//                                   )}
//                                 </div>

//                                 <div className="min-w-0 max-w-[200px]">
//                                   <p className="truncate text-[11px] font-extrabold leading-tight text-[#22124D]">
//                                     {displayDeviceModel}
//                                   </p>
//                                   <p className="mt-0.5 font-mono text-[8.5px] font-bold tracking-tight text-[#7F6EA6]">
//                                     Req #{rental.rental_id} by Admin
//                                   </p>
//                                 </div>
//                               </div>
//                             </td>

//                             {/* Patient / Client & Care Center */}
//                             <td className="px-4 py-2.5 align-middle">
//                               <div className="flex items-start gap-2">
//                                 <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3EFFF] text-[#5d2ed7] mt-0.5">
//                                   <UserRound size={12} />
//                                 </div>
//                                 <div className="min-w-0">
//                                   <p className="max-w-[200px] truncate text-[10.5px] font-bold text-[#22124D]">
//                                     {rental.patient_name || "N/A"}
//                                   </p>

//                                   {careCenterName && (
//                                     <div className="flex max-w-[200px] items-center gap-1 truncate text-[8.5px] font-medium text-[#7F6EA6] mt-0.5">
//                                       <Building2
//                                         size={9}
//                                         className="shrink-0 text-[#9C8AC7]"
//                                       />
//                                       <span className="truncate">
//                                         {careCenterName}
//                                         {careCenterAddress
//                                           ? ` · ${careCenterAddress}`
//                                           : ""}
//                                       </span>
//                                     </div>
//                                   )}
//                                 </div>
//                               </div>
//                             </td>

//                             {/* Bed Number */}
//                             <td className="px-3 py-2.5 align-middle">
//                               <span className="inline-flex min-w-[50px] items-center justify-center rounded-md border border-[#E3D9FF] bg-[#FAF8FF] px-2 py-0.5 text-[9.5px] font-bold text-[#553E82]">
//                                 {rental.care_bed_no || "—"}
//                               </span>
//                             </td>

//                             {/* Combined Login & Logout Date Column */}
//                             <td className="px-3 py-2.5 align-middle">
//                               <div className="flex flex-col gap-0.5">
//                                 <div className="flex items-center gap-1 text-[9.5px]">
//                                   <span className="text-[8px] font-bold uppercase tracking-wider text-[#9C8AC7]">
//                                     In:
//                                   </span>
//                                   <span className="font-semibold text-[#22124D]">
//                                     {formatDisplayDate(rental.login_date)}
//                                   </span>
//                                 </div>
//                                 <div className="flex items-center gap-1 text-[9.5px]">
//                                   <span className="text-[8px] font-bold uppercase tracking-wider text-[#9C8AC7]">
//                                     Out:
//                                   </span>
//                                   <span
//                                     className={`font-semibold ${
//                                       logoutDateVal
//                                         ? "text-[#553E82]"
//                                         : "text-[#B8A7DC] italic"
//                                     }`}
//                                   >
//                                     {formatDisplayDate(logoutDateVal)}
//                                   </span>
//                                 </div>
//                               </div>
//                             </td>

//                             {/* Days */}
//                             <td className="px-3 py-2.5 align-middle">
//                               {calculateTotalDays(
//                                 rental.login_date,
//                                 logoutDateVal,
//                                 rental.status,
//                               )}
//                             </td>

//                             {/* Actions */}
//                             <td className="px-3 py-2.5 align-middle">
//                               <div
//                                 className="flex items-center justify-center gap-1"
//                                 onClick={(e) => e.stopPropagation()}
//                               >
//                                 <Link
//                                   to={`/rental-edit/${rental.rental_id}`}
//                                   className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E8DEFF] bg-[#F3EFFF] text-[#5d2ed7] transition hover:border-[#D3C4FC] hover:bg-[#EAE2FF]"
//                                   title="Edit rental"
//                                 >
//                                   <Pencil size={12} strokeWidth={2.1} />
//                                 </Link>

//                                 <button
//                                   type="button"
//                                   onClick={(e) =>
//                                     handleDeleteClick(e, rental.rental_id)
//                                   }
//                                   className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 hover:text-rose-700"
//                                   title="Delete rental"
//                                 >
//                                   <Trash2 size={12} strokeWidth={2.1} />
//                                 </button>
//                               </div>
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* Pagination */}
//                 <div className="flex flex-col items-center justify-between gap-2.5 border-t border-[#F3EFFF] bg-[#FAF8FF] px-4 py-2.5 sm:flex-row">
//                   <p className="text-[9px] font-medium text-[#7F6EA6]">
//                     Showing{" "}
//                     <span className="font-bold text-[#22124D]">
//                       {indexOfFirstRecord + 1}
//                     </span>{" "}
//                     –{" "}
//                     <span className="font-bold text-[#22124D]">
//                       {Math.min(indexOfLastRecord, filteredRentals.length)}
//                     </span>{" "}
//                     of{" "}
//                     <span className="font-bold text-[#22124D]">
//                       {filteredRentals.length}
//                     </span>{" "}
//                     records
//                   </p>

//                   <div className="flex items-center gap-1">
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setCurrentPage((prev) => Math.max(prev - 1, 1))
//                       }
//                       disabled={currentPage === 1}
//                       className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white text-[#553E82] transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF] disabled:opacity-35"
//                       title="Previous page"
//                     >
//                       <ChevronLeft size={13} />
//                     </button>

//                     {Array.from({ length: totalPages }, (_, i) => i + 1)
//                       .filter((page) => {
//                         return (
//                           page === 1 ||
//                           page === totalPages ||
//                           Math.abs(page - currentPage) <= 1
//                         );
//                       })
//                       .map((page, idx, arr) => {
//                         const prevPage = arr[idx - 1];
//                         const showEllipsis = prevPage && page - prevPage > 1;
//                         return (
//                           <React.Fragment key={page}>
//                             {showEllipsis && (
//                               <span className="px-0.5 text-[9px] text-[#A697C7]">
//                                 …
//                               </span>
//                             )}
//                             <button
//                               type="button"
//                               onClick={() => setCurrentPage(page)}
//                               className={`h-7 min-w-[28px] rounded-md border px-1.5 text-[9px] font-extrabold transition ${
//                                 currentPage === page
//                                   ? "border-[#5d2ed7] bg-[#5d2ed7] text-white shadow-sm"
//                                   : "border-[#E3D9FF] bg-white text-[#553E82] hover:bg-[#FAF8FF]"
//                               }`}
//                             >
//                               {page}
//                             </button>
//                           </React.Fragment>
//                         );
//                       })}

//                     <button
//                       type="button"
//                       onClick={() =>
//                         setCurrentPage((prev) => Math.min(prev + 1, totalPages))
//                       }
//                       disabled={currentPage === totalPages}
//                       className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white text-[#553E82] transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF] disabled:opacity-35"
//                       title="Next page"
//                     >
//                       <ChevronRight size={13} />
//                     </button>
//                   </div>
//                 </div>
//               </>
//             )}
//           </section>
//         </div>
//       </div>

//       {/* CALCULATE DAYS MODAL */}
//       {calcModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
//           <button
//             type="button"
//             aria-label="Close calculator"
//             className="absolute inset-0 cursor-default bg-[#22124D]/55 backdrop-blur-[2px]"
//             onClick={closeCalcModal}
//           />

//           <div className="relative w-full max-w-[420px] overflow-hidden rounded-[18px] border border-white/30 bg-white shadow-[0_20px_60px_rgba(37,15,97,0.25)] animate-in fade-in zoom-in-95 duration-150">
//             <div className="relative overflow-hidden bg-gradient-to-r from-[#250F61] via-[#421E9F] to-[#5d2ed7] px-4 py-3.5 text-white">
//               <div className="relative z-10 flex items-start justify-between gap-3">
//                 <div className="flex items-center gap-2.5">
//                   <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.15]">
//                     <Calculator size={15} />
//                   </div>
//                   <div>
//                     <h3 className="text-[14px] font-extrabold tracking-tight">
//                       Calculate Total Days
//                     </h3>
//                     <p className="text-[9px] text-purple-200/80">
//                       Temporary calculator · does not alter records
//                     </p>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={closeCalcModal}
//                   className="flex h-7 w-7 items-center justify-center rounded-md bg-white/[0.1] text-white/80 hover:bg-white/[0.2]"
//                 >
//                   <X size={13} />
//                 </button>
//               </div>
//             </div>

//             <div className="p-4">
//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 <div>
//                   <label className="mb-1 block text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6]">
//                     Login Date
//                   </label>
//                   <input
//                     type="date"
//                     value={editLoginDate}
//                     onChange={(e) => setEditLoginDate(e.target.value)}
//                     className="h-9 w-full rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-2.5 text-[10px] font-semibold text-[#22124D] outline-none focus:border-[#5d2ed7] focus:bg-white"
//                   />
//                 </div>

//                 <div>
//                   <label className="mb-1 block text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6]">
//                     Logout Date
//                   </label>
//                   <input
//                     type="date"
//                     value={editLogoutDate}
//                     onChange={(e) => setEditLogoutDate(e.target.value)}
//                     className="h-9 w-full rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-2.5 text-[10px] font-semibold text-[#22124D] outline-none focus:border-[#5d2ed7] focus:bg-white"
//                   />
//                 </div>
//               </div>

//               <div
//                 className={`mt-4 rounded-xl border p-3.5 text-center ${
//                   !editLogoutDate && modalDays >= 30
//                     ? "border-amber-200 bg-amber-50"
//                     : "border-[#E3D9FF] bg-[#FAF8FF]"
//                 }`}
//               >
//                 <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#5d2ed7] shadow-sm">
//                   <Clock3 size={13} />
//                 </div>
//                 <p className="mt-2 text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6]">
//                   Calculated Rental Days
//                 </p>
//                 <div className="mt-1 flex items-baseline justify-center gap-1">
//                   <span className="text-[24px] font-black tracking-tight text-[#5d2ed7]">
//                     {modalDays}
//                   </span>
//                   <span className="text-[13px] font-bold text-[#8B7BB5]">
//                     / {modalSecond}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex items-center justify-end gap-2 border-t border-[#F3EFFF] bg-[#FAF8FF] px-4 py-3">
//               <button
//                 type="button"
//                 onClick={clearCalculator}
//                 disabled={!editLoginDate && !editLogoutDate}
//                 className="h-8 rounded-lg border border-[#E3D9FF] bg-white px-3 text-[9.5px] font-bold text-[#553E82] hover:bg-[#FAF8FF] disabled:opacity-40"
//               >
//                 Clear
//               </button>
//               <button
//                 type="button"
//                 onClick={closeCalcModal}
//                 className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-3.5 text-[9.5px] font-extrabold text-white"
//               >
//                 <CheckCircle2 size={12} />
//                 Done
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </DashboardLayout>
//   );
// }







import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import DashboardLayout from "../Admin/Layout";
import { useNavigate, Link } from "react-router-dom";
import {
  AlertTriangle,
  Building2,
  Calculator,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  UserRound,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const RENTAL_FILTER_STORAGE_KEY = "odcom_rental_master_filters_v4";

const loadSavedRentalFilters = () => {
  try {
    return JSON.parse(sessionStorage.getItem(RENTAL_FILTER_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const ROW_HIGHLIGHT_CLASSES = {
  amber: "bg-amber-50/90 hover:bg-amber-100/70",
  rose: "bg-rose-50/90 hover:bg-rose-100/70",
  emerald: "bg-emerald-50/90 hover:bg-emerald-100/70",
  sky: "bg-sky-50/90 hover:bg-sky-100/70",
};

export default function RentalMasterList() {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getCurrentUser(), []);
  const userRole = currentUser.role || "admin";
  const isStaff = ["admin", "delivery_express"].includes(userRole);
  const isAdmin = userRole === "admin";

  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [careCenters, setCareCenters] = useState([]);
  const [devices, setDevices] = useState([]);
  const [selectedRentalId, setSelectedRentalId] = useState(null);

  // Pending Deemed Requests Queue
  const [pendingRequests, setPendingRequests] = useState([]);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [reviewingId, setReviewingId] = useState(null);

  const savedFilters = useMemo(() => loadSavedRentalFilters(), []);

  const [searchTerm, setSearchTerm] = useState(savedFilters.searchTerm || "");
  const [debouncedSearch, setDebouncedSearch] = useState(savedFilters.searchTerm || "");
  const [careCenterFilter, setCareCenterFilter] = useState(savedFilters.careCenterFilter || "All");
  const [deviceFilter, setDeviceFilter] = useState(savedFilters.deviceFilter || "All");
  const [dealTypeFilter, setDealTypeFilter] = useState(savedFilters.dealTypeFilter || "All");
  const [unitTypeFilter, setUnitTypeFilter] = useState(savedFilters.unitTypeFilter || "All");
  const [modeTypeFilter, setModeTypeFilter] = useState(savedFilters.modeTypeFilter || "All");
  const [statusFilter, setStatusFilter] = useState(savedFilters.statusFilter || "All");

  // Persisted Sorting States (Prevents unexpected sort reset after updating a requisition)
  const [sortField, setSortField] = useState(savedFilters.sortField ?? null);
  const [sortDirection, setSortDirection] = useState(savedFilters.sortDirection || "asc");

  // Manual Trace Date Range
  const [selectedDateField, setSelectedDateField] = useState(savedFilters.selectedDateField || "record_date");
  const [recordDateFrom, setRecordDateFrom] = useState(savedFilters.recordDateFrom || "");
  const [recordDateTo, setRecordDateTo] = useState(savedFilters.recordDateTo || "");

  const [currentPage, setCurrentPage] = useState(
    Number(savedFilters.currentPage) > 0 ? Number(savedFilters.currentPage) : 1
  );
  const recordsPerPage = 10;
  const hasInitializedFilters = useRef(false);

  // Calculator Modal
  const [calcModalOpen, setCalcModalOpen] = useState(false);
  const [editLoginDate, setEditLoginDate] = useState("");
  const [editLogoutDate, setEditLogoutDate] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    sessionStorage.setItem(
      RENTAL_FILTER_STORAGE_KEY,
      JSON.stringify({
        searchTerm,
        careCenterFilter,
        deviceFilter,
        dealTypeFilter,
        unitTypeFilter,
        modeTypeFilter,
        statusFilter,
        selectedDateField,
        recordDateFrom,
        recordDateTo,
        sortField,
        sortDirection,
        currentPage,
      })
    );
  }, [
    searchTerm,
    careCenterFilter,
    deviceFilter,
    dealTypeFilter,
    unitTypeFilter,
    modeTypeFilter,
    statusFilter,
    selectedDateField,
    recordDateFrom,
    recordDateTo,
    sortField,
    sortDirection,
    currentPage,
  ]);

  const fetchRentals = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (dealTypeFilter !== "All") params.set("deal_type", dealTypeFilter);
      if (unitTypeFilter !== "All") params.set("unit_type", unitTypeFilter);
      if (modeTypeFilter !== "All") params.set("mode_type", modeTypeFilter);
      if (careCenterFilter !== "All") params.set("care_center_id", careCenterFilter);
      if (deviceFilter !== "All") params.set("device_id", deviceFilter);

      const query = params.toString();
      const res = await fetch(`${API_BASE_URL}/api/rentals${query ? `?${query}` : ""}`, {
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });
      const result = await res.json();
      setRentals(result.success ? result.data || [] : []);
    } catch {
      setRentals([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, dealTypeFilter, unitTypeFilter, modeTypeFilter, careCenterFilter, deviceFilter]);

  const fetchPendingRequests = useCallback(async () => {
    if (!isStaff) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/rentals/requests/pending`, {
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });
      const result = await res.json();
      if (result.success) setPendingRequests(result.data || []);
    } catch {}
  }, [isStaff]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { ...(token && { Authorization: `Bearer ${token}` }) };

    if (isStaff) {
      fetch(`${API_BASE_URL}/api/carecenters`, { headers })
        .then((r) => r.json())
        .then((res) => setCareCenters((res.data || []).filter((c) => c.status === "active")))
        .catch(() => {});

      fetch(`${API_BASE_URL}/api/devices`, { headers })
        .then((r) => r.json())
        .then((res) => setDevices((res.data || []).filter((d) => d.status === "active")))
        .catch(() => {});
    }
  }, [isStaff]);

  useEffect(() => {
    fetchRentals();
    fetchPendingRequests();
  }, [fetchRentals, fetchPendingRequests]);

  const handleReviewDecision = async (requestId, decision) => {
    if (!isAdmin || reviewingId) return;
    setReviewingId(requestId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/rentals/requests/${requestId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      alert(`Deemed Request ${decision.toLowerCase()} successfully.`);
      fetchPendingRequests();
      fetchRentals();
    } catch (err) {
      alert(err.message);
    } finally {
      setReviewingId(null);
    }
  };

  const handleColorChange = async (e, rentalId, color) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      await fetch(`${API_BASE_URL}/api/rentals/${rentalId}/highlight`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ highlight_color: color }),
      });
      setRentals((prev) =>
        prev.map((r) => (r.rental_id === rentalId ? { ...r, highlight_color: color } : r))
      );
    } catch {}
  };

  const handleDeleteClick = async (e, rentalId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this rental record?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/rentals/${rentalId}`, {
        method: "DELETE",
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setRentals((prev) => prev.filter((item) => item.rental_id !== rentalId));
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleReset = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setCareCenterFilter("All");
    setDeviceFilter("All");
    setDealTypeFilter("All");
    setUnitTypeFilter("All");
    setModeTypeFilter("All");
    setStatusFilter("All");
    setSelectedDateField("record_date");
    setRecordDateFrom("");
    setRecordDateTo("");
    setSortField(null);
    setSortDirection("asc");
    setCurrentPage(1);
    setSelectedRentalId(null);
    sessionStorage.removeItem(RENTAL_FILTER_STORAGE_KEY);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getDaysNumber = (loginDate, logoutDate) => {
    if (!loginDate) return 0;
    const start = new Date(loginDate);
    const end = logoutDate ? new Date(logoutDate) : new Date();
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    return Math.round(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getSecondNumber = (loginDate, logoutDate) => {
    if (!loginDate) return 0;
    const start = new Date(loginDate);
    const end = logoutDate ? new Date(logoutDate) : new Date();
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    const diffDays = getDaysNumber(loginDate, logoutDate);
    const isSameMonth =
      start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();
    return isSameMonth ? diffDays : end.getDate();
  };

  const calculateTotalDays = (loginDate, logoutDate, status) => {
    if (!loginDate) return "0";
    const diffDays = getDaysNumber(loginDate, logoutDate);
    const secondNumber = getSecondNumber(loginDate, logoutDate);

    if (!logoutDate) {
      const upper = (status || "").toUpperCase();
      if (["ACTIVE", "RUNNING", "DELIVERED", "PENDING"].includes(upper) && diffDays >= 30) {
        return (
          <div className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-extrabold text-amber-700">
            <AlertTriangle size={11} />
            {diffDays}/{secondNumber} · Due
          </div>
        );
      }
    }

    return (
      <span className="inline-flex rounded-md border border-[#E3D9FF] bg-[#FAF8FF] px-2 py-0.5 text-[10.5px] font-bold text-[#553E82]">
        {diffDays}/{secondNumber}
      </span>
    );
  };

  const formatDisplayDate = (dateString) => {
    if (!dateString) return "N/A";
    if (dateString.includes("-") && dateString.split("-")[0].length === 4) {
      const parts = dateString.split("-");
      const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
      if (!isNaN(dateObj)) {
        return dateObj
          .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
          .replace(/ /g, "-");
      }
    }
    return dateString;
  };

  const getDateOnly = (value) => {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}/.test(String(value))) return String(value).slice(0, 10);
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const filteredRentals = useMemo(() => {
    let result = rentals.filter((rental) => {
      const status = (rental.status || "").toUpperCase();
      let matchesStatus = true;
      if (statusFilter === "ACTIVE") matchesStatus = ["ACTIVE", "RUNNING", "DELIVERED"].includes(status);
      else if (statusFilter === "PENDING") matchesStatus = rental.approval_status === "PENDING" || status === "PENDING";
      else if (statusFilter === "INACTIVE") matchesStatus = status === "INACTIVE";
      else if (statusFilter === "CLOSED") matchesStatus = ["CLOSE", "CLOSED", "COMPLETED"].includes(status);
      else if (statusFilter !== "All") matchesStatus = status === statusFilter;
      if (!matchesStatus) return false;

      let rawDateValue = "";
      if (selectedDateField === "logout_date") rawDateValue = rental.login_out_date || rental.logout_date;
      else if (selectedDateField === "recall_date") rawDateValue = rental.recall_date;
      else if (selectedDateField === "login_date") rawDateValue = rental.login_date;
      else if (selectedDateField === "system_date") rawDateValue = rental.created_at || rental.system_date;
      else rawDateValue = rental.record_date;

      const dateToCompare = getDateOnly(rawDateValue);
      if (!recordDateFrom && !recordDateTo) return true;
      if (!dateToCompare) return false;
      if (recordDateFrom && dateToCompare < recordDateFrom) return false;
      if (recordDateTo && dateToCompare > recordDateTo) return false;
      return true;
    });

    if (sortField) {
      result = [...result].sort((a, b) => {
        const dir = sortDirection === "asc" ? 1 : -1;

        // 1. Req # sort
        if (sortField === "equipment") {
          return dir * ((Number(a.rental_id) || 0) - (Number(b.rental_id) || 0));
        }

        // 2. Login Date sort (Recent -> Old, tie-break by Req # Recent -> Old)
        if (sortField === "login_date") {
          const tA = a.login_date ? new Date(a.login_date).getTime() : 0;
          const tB = b.login_date ? new Date(b.login_date).getTime() : 0;
          if (tA !== tB) return sortDirection === "asc" ? tB - tA : tA - tB;
          return (Number(b.rental_id) || 0) - (Number(a.rental_id) || 0);
        }

        // 3. Logout Date sort (N/A first, then Recent -> Old, tie-break by Login Date N/A & Recent -> Old)
        if (sortField === "logout_date") {
          const outA = (a.login_out_date || a.logout_date || "").trim();
          const outB = (b.login_out_date || b.logout_date || "").trim();
          const isNaA = !outA || ["N/A", "NULL"].includes(outA.toUpperCase());
          const isNaB = !outB || ["N/A", "NULL"].includes(outB.toUpperCase());

          if (isNaA && !isNaB) return sortDirection === "asc" ? -1 : 1;
          if (!isNaA && isNaB) return sortDirection === "asc" ? 1 : -1;

          if (!isNaA && !isNaB) {
            const diffOut = new Date(outB).getTime() - new Date(outA).getTime();
            if (diffOut !== 0) return sortDirection === "asc" ? diffOut : -diffOut;
          }

          const inA = (a.login_date || "").trim();
          const inB = (b.login_date || "").trim();
          if (!inA && inB) return -1;
          if (inA && !inB) return 1;
          if (inA && inB) {
            const diffIn = new Date(inB).getTime() - new Date(inA).getTime();
            if (diffIn !== 0) return diffIn;
          }
          return (Number(b.rental_id) || 0) - (Number(a.rental_id) || 0);
        }

        // 4. Rental Days sort
        if (sortField === "rental_days") {
          const dA = getDaysNumber(a.login_date, a.login_out_date || a.logout_date);
          const dB = getDaysNumber(b.login_date, b.login_out_date || b.logout_date);
          return dir * (dA - dB);
        }

        return 0;
      });
    }

    return result;
  }, [
    rentals,
    statusFilter,
    selectedDateField,
    recordDateFrom,
    recordDateTo,
    sortField,
    sortDirection,
  ]);

  const handleDownloadManualTrace = () => {
    if (!filteredRentals.length) {
      alert("No requisitions found in the selected date range.");
      return;
    }

    const headers = [
      "Req ID",
      "Approval Status",
      "Status",
      "Device",
      "Serial No",
      "Accessories",
      "Patient Name",
      "Patient Mobile",
      "Care Center",
      "Bed No",
      "Referral Doctor",
      "Record Date",
      "Login Date",
      "Logout Date",
      "Recall Date",
      "Rental Days",
      "Billing Type",
      "Rental Charge",
      "Deposit",
      "Installation Charge",
    ];

    const rows = filteredRentals.map((r) => [
      r.rental_id,
      r.approval_status || "APPROVED",
      r.status || "",
      `"${(r.device?.device_name || "").replace(/"/g, '""')}"`,
      `"${(r.serial_no || "").replace(/"/g, '""')}"`,
      `"${(Array.isArray(r.accessory_id) ? r.accessory_id.join(", ") : "").replace(/"/g, '""')}"`,
      `"${(r.patient_name || "").replace(/"/g, '""')}"`,
      `"${(r.patient_mob_no || "").replace(/"/g, '""')}"`,
      `"${(r.careCenter?.carecenter_name || "Direct").replace(/"/g, '""')}"`,
      `"${(r.care_bed_no || "").replace(/"/g, '""')}"`,
      `"${(r.care_referal || "").replace(/"/g, '""')}"`,
      r.record_date || "",
      r.login_date || "",
      r.login_out_date || "N/A",
      r.recall_date || "",
      getDaysNumber(r.login_date, r.login_out_date),
      r.billing_type || "",
      r.rental_charge || 0,
      r.deposit_advance || 0,
      r.installation_charge || 0,
    ]);

    const csv = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    const rangeStr = recordDateFrom || recordDateTo ? `${recordDateFrom || "start"}_to_${recordDateTo || "end"}` : "all";
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", `Manual_Trace_${selectedDateField}_${rangeStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalPages = Math.ceil(filteredRentals.length / recordsPerPage) || 1;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredRentals.slice(indexOfFirstRecord, indexOfLastRecord);

  useEffect(() => {
    if (!hasInitializedFilters.current) {
      hasInitializedFilters.current = true;
      return;
    }
    setCurrentPage(1);
  }, [
    debouncedSearch,
    careCenterFilter,
    deviceFilter,
    dealTypeFilter,
    unitTypeFilter,
    modeTypeFilter,
    statusFilter,
    selectedDateField,
    recordDateFrom,
    recordDateTo,
  ]);

  const modalDays = getDaysNumber(editLoginDate, editLogoutDate);
  const modalSecond = getSecondNumber(editLoginDate, editLogoutDate);
  const selectClass =
    "h-9 w-full appearance-none rounded-lg border border-[#E3D9FF] bg-white px-2.5 text-[10.5px] font-bold text-[#553E82] outline-none hover:border-[#D3C4FC] focus:border-[#5d2ed7] cursor-pointer";

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#FAF8FF] px-3 py-4 sm:px-5 lg:px-6">
        <div className="mx-auto w-full max-w-[1540px] space-y-4">
          {/* CONTROL CARD */}
          <section className="rounded-[18px] border border-[#E3D9FF] bg-white shadow-sm">
            <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#421E9F] to-[#5d2ed7] text-white">
                  <Package size={20} />
                </div>
                <div>
                  <h1 className="text-[19px] font-extrabold text-[#22124D] sm:text-[21px]">
                    Rental Master
                  </h1>
                </div>
              </div>

              {/* MANUAL TRACE DATE RANGE + DOWNLOAD */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedDateField}
                  onChange={(e) => setSelectedDateField(e.target.value)}
                  className="h-8 rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-2 text-[9px] font-extrabold uppercase text-[#553E82]"
                >
                  <option value="record_date">Record Date</option>
                  <option value="login_date">Login Date</option>
                  <option value="logout_date">Logout Date</option>
                  <option value="recall_date">Recall Date</option>
                  <option value="system_date">System Date</option>
                </select>

                <input
                  type="date"
                  value={recordDateFrom}
                  max={recordDateTo || undefined}
                  onChange={(e) => setRecordDateFrom(e.target.value)}
                  className="h-8 rounded-lg border border-[#E3D9FF] bg-white px-2 text-[9.5px] font-bold text-[#553E82]"
                />
                <span className="text-[9px] font-bold text-[#7F6EA6]">to</span>
                <input
                  type="date"
                  value={recordDateTo}
                  min={recordDateFrom || undefined}
                  onChange={(e) => setRecordDateTo(e.target.value)}
                  className="h-8 rounded-lg border border-[#E3D9FF] bg-white px-2 text-[9.5px] font-bold text-[#553E82]"
                />

                <button
                  type="button"
                  onClick={handleDownloadManualTrace}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[9.5px] font-extrabold text-emerald-700 hover:bg-emerald-100"
                  title="Download all requisitions in selected date range"
                >
                  <Download size={12} />
                  Download Trace
                </button>
              </div>

              {/* RIGHT ACTIONS */}
              <div className="flex flex-wrap items-center gap-2">
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => setApprovalModalOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 text-[10px] font-extrabold text-amber-800 hover:bg-amber-100"
                  >
                    <ShieldAlert size={13} />
                    Deemed Requests ({pendingRequests.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setCalcModalOpen(true)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E3D9FF] bg-[#F3EFFF] text-[#5d2ed7]"
                  title="Rental days calculator"
                >
                  <Calculator size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    fetchRentals();
                    fetchPendingRequests();
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E3D9FF] bg-white px-3 text-[10px] font-bold text-[#553E82]"
                >
                  <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
                  Refresh
                </button>

                {isStaff && (
                  <button
                    type="button"
                    onClick={() => navigate("/rental-requisition")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#421E9F] to-[#5d2ed7] px-4 text-[10px] font-extrabold text-white"
                  >
                    <Plus size={14} />
                    Log New Requisition
                  </button>
                )}
              </div>
            </div>

            {/* FILTERS */}
            {isStaff && (
              <div className="border-t border-[#F3EFFF] px-4 py-3 sm:px-5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-[minmax(200px,1.5fr)_repeat(6,minmax(105px,1fr))_auto]">
                  <div className="relative">
                    <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9C8AC7]" />
                    <input
                      type="text"
                      placeholder="Find rental records"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-9 w-full rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] pl-8 pr-3 text-[10.5px] font-semibold text-[#22124D]"
                    />
                  </div>

                  <select value={careCenterFilter} onChange={(e) => setCareCenterFilter(e.target.value)} className={selectClass}>
                    <option value="All">Care Center · All</option>
                    {careCenters.map((c) => (
                      <option key={c.carecenter_id} value={String(c.carecenter_id)}>{c.carecenter_name}</option>
                    ))}
                  </select>

                  <select value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)} className={selectClass}>
                    <option value="All">Device · All</option>
                    {devices.map((d) => (
                      <option key={d.device_id} value={String(d.device_id)}>{d.device_name}</option>
                    ))}
                  </select>

                  <select value={dealTypeFilter} onChange={(e) => setDealTypeFilter(e.target.value)} className={selectClass}>
                    <option value="All">Deal · All</option>
                    <option value="B2B">B2B</option>
                    <option value="B2C">B2C</option>
                  </select>

                  <select value={unitTypeFilter} onChange={(e) => setUnitTypeFilter(e.target.value)} className={selectClass}>
                    <option value="All">Unit · All</option>
                    <option value="BWF">BWF</option>
                    <option value="ODCOM">ODCOM</option>
                  </select>

                  <select value={modeTypeFilter} onChange={(e) => setModeTypeFilter(e.target.value)} className={selectClass}>
                    <option value="All">Mode · All</option>
                    <option value="Prepaid">Prepaid</option>
                    <option value="Postpaid">Postpaid</option>
                  </select>

                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
                    <option value="All">Status · All</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="PENDING">Pending Approval</option>
                    <option value="CLOSED">Closed</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-[#E3D9FF] bg-white px-2.5 text-[9.5px] font-bold text-[#7F6EA6] hover:text-[#5d2ed7]"
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* TABLE */}
          <section className="overflow-hidden rounded-[16px] border border-[#E3D9FF] bg-white shadow-sm">
            {loading ? (
              <div className="py-20 text-center text-xs font-bold text-[#5d2ed7]">Loading rental records…</div>
            ) : filteredRentals.length === 0 ? (
              <div className="py-16 text-center text-xs font-bold text-[#7F6EA6]">No rental records found.</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#F3EFFF] bg-[#FAF8FF] text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6]">
                        <th className="px-4 py-2.5">
                          <button type="button" onClick={() => handleSort("equipment")} className="inline-flex items-center gap-1">
                            Equipment / Req # <ArrowUpDown size={11} />
                          </button>
                        </th>
                        <th className="px-4 py-2.5">Patient / Client</th>
                        <th className="px-3 py-2.5">Bed No.</th>
                        <th className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => handleSort("login_date")} className="inline-flex items-center gap-0.5 hover:text-[#5d2ed7]">
                              Login <ArrowUpDown size={10} />
                            </button>
                            <span>/</span>
                            <button type="button" onClick={() => handleSort("logout_date")} className="inline-flex items-center gap-0.5 hover:text-[#5d2ed7]">
                              Logout <ArrowUpDown size={10} />
                            </button>
                          </div>
                        </th>
                        <th className="px-3 py-2.5">
                          <button type="button" onClick={() => handleSort("rental_days")} className="inline-flex items-center gap-1 hover:text-[#5d2ed7]">
                            Rental Days <ArrowUpDown size={11} />
                          </button>
                        </th>
                        {isStaff && <th className="px-3 py-2.5">Highlight</th>}
                        <th className="px-3 py-2.5 text-center">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F3EFFF]">
                      {currentRecords.map((rental) => {
                        const displayDeviceModel = rental.device?.device_name || "Equipment Asset";
                        const careCenterName = rental.careCenter?.carecenter_name;
                        const logoutDateVal = rental.login_out_date || rental.logout_date;
                        const rowTint = ROW_HIGHLIGHT_CLASSES[rental.highlight_color] || "hover:bg-[#FAF8FF]";

                        return (
                          <tr
                            key={rental.rental_id}
                            onClick={() => navigate(`/rental-view/${rental.rental_id}`)}
                            className={`cursor-pointer transition-colors ${rowTint}`}
                          >
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8DEFF] bg-[#F3EFFF] text-[#5d2ed7]">
                                  <Package size={14} />
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-[11px] font-extrabold text-[#22124D]">{displayDeviceModel}</p>
                                    {rental.approval_status === "PENDING" && (
                                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[8px] font-extrabold text-amber-800">
                                        DEEMED (PENDING)
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-mono text-[8.5px] font-bold text-[#7F6EA6]">
                                    Req #{rental.rental_id} {rental.created_by_name ? `by ${rental.created_by_name}` : ""}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-2.5">
                              <p className="text-[10.5px] font-bold text-[#22124D]">{rental.patient_name || "N/A"}</p>
                              {careCenterName && (
                                <p className="text-[8.5px] text-[#7F6EA6]">{careCenterName}</p>
                              )}
                            </td>

                            <td className="px-3 py-2.5">
                              <span className="rounded-md border border-[#E3D9FF] bg-[#FAF8FF] px-2 py-0.5 text-[9.5px] font-bold text-[#553E82]">
                                {rental.care_bed_no || "—"}
                              </span>
                            </td>

                            <td className="px-3 py-2.5 text-[9.5px]">
                              <div><span className="text-[#9C8AC7]">In:</span> <strong>{formatDisplayDate(rental.login_date)}</strong></div>
                              <div><span className="text-[#9C8AC7]">Out:</span> <strong>{formatDisplayDate(logoutDateVal)}</strong></div>
                            </td>

                            <td className="px-3 py-2.5">
                              {calculateTotalDays(rental.login_date, logoutDateVal, rental.status)}
                            </td>

                            {isStaff && (
                              <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center gap-1">
                                  {["amber", "rose", "emerald", "sky"].map((color) => (
                                    <button
                                      key={color}
                                      type="button"
                                      onClick={(e) => handleColorChange(e, rental.rental_id, color)}
                                      className={`h-4 w-4 rounded-full border ${
                                        color === "amber" ? "bg-amber-300" :
                                        color === "rose" ? "bg-rose-300" :
                                        color === "emerald" ? "bg-emerald-300" : "bg-sky-300"
                                      } ${rental.highlight_color === color ? "ring-2 ring-[#5d2ed7]" : ""}`}
                                      title={`Highlight ${color}`}
                                    />
                                  ))}
                                  {rental.highlight_color && (
                                    <button
                                      type="button"
                                      onClick={(e) => handleColorChange(e, rental.rental_id, null)}
                                      className="ml-1 text-[9px] font-bold text-[#7F6EA6] hover:text-rose-600"
                                      title="Clear highlight"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}

                            <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-center gap-1">
                                {isStaff && (
                                  <Link
                                    to={`/rental-edit/${rental.rental_id}`}
                                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E8DEFF] bg-[#F3EFFF] text-[#5d2ed7]"
                                    title="Edit"
                                  >
                                    <Pencil size={12} />
                                  </Link>
                                )}
                                {isAdmin && (
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteClick(e, rental.rental_id)}
                                    className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600"
                                    title="Delete"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-[#F3EFFF] bg-[#FAF8FF] px-4 py-2.5">
                  <p className="text-[9px] font-medium text-[#7F6EA6]">
                    Showing {indexOfFirstRecord + 1} – {Math.min(indexOfLastRecord, filteredRentals.length)} of {filteredRentals.length}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      disabled={currentPage === 1}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white disabled:opacity-35"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <span className="px-2 text-[10px] font-bold text-[#22124D]">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white disabled:opacity-35"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* DEEMED REQUESTS APPROVAL MODAL */}
      {approvalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#22124D]/55 backdrop-blur-[2px]" onClick={() => setApprovalModalOpen(false)} />
          <div className="relative max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-[20px] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#250F61] to-[#5d2ed7] px-5 py-4 text-white">
              <h3 className="text-sm font-extrabold">Deemed Requests Queue (Awaiting Admin Approval)</h3>
              <button onClick={() => setApprovalModalOpen(false)}><X size={16} /></button>
            </div>
            <div className="max-h-[65vh] space-y-3 overflow-y-auto p-5">
              {pendingRequests.length === 0 ? (
                <p className="py-8 text-center text-xs font-bold text-[#7F6EA6]">No pending deemed requests.</p>
              ) : (
                pendingRequests.map((reqItem) => (
                  <div key={reqItem.request_id} className="rounded-xl border border-[#E3D9FF] bg-[#FAF8FF] p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[9px] font-extrabold text-amber-800">
                          {reqItem.action_type} · REQ #{reqItem.rental_id}
                        </span>
                        <p className="mt-1 text-xs font-bold text-[#22124D]">
                          Requested by {reqItem.requested_by_name}
                        </p>
                      </div>
                      {isAdmin && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={reviewingId === reqItem.request_id}
                            onClick={() => handleReviewDecision(reqItem.request_id, "APPROVED")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[10px] font-extrabold text-white hover:bg-emerald-700"
                          >
                            <Check size={12} /> Approve
                          </button>
                          <button
                            type="button"
                            disabled={reviewingId === reqItem.request_id}
                            onClick={() => handleReviewDecision(reqItem.request_id, "REJECTED")}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-[10px] font-extrabold text-white hover:bg-rose-700"
                          >
                            <X size={12} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5 space-y-1 border-t border-[#E3D9FF] pt-2 text-[10.5px]">
                      {(reqItem.changes_diff || []).map((d, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="font-bold text-[#553E82]">{d.box_name}:</span>
                          <span className="text-[#22124D]">
                            <span className="text-rose-600 line-through">{d.old_value}</span> →{" "}
                            <span className="font-bold text-emerald-700">{d.new_value}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* DAYS CALCULATOR MODAL */}
      {calcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
          <div className="absolute inset-0 bg-[#22124D]/55" onClick={() => setCalcModalOpen(false)} />
          <div className="relative w-full max-w-[400px] rounded-[18px] bg-white p-5 shadow-xl">
            <h3 className="text-sm font-extrabold text-[#22124D]">Calculate Total Days</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold uppercase text-[#7F6EA6]">Login Date</label>
                <input type="date" value={editLoginDate} onChange={(e) => setEditLoginDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#E3D9FF] px-2 text-xs" />
              </div>
              <div>
                <label className="text-[9px] font-bold uppercase text-[#7F6EA6]">Logout Date</label>
                <input type="date" value={editLogoutDate} onChange={(e) => setEditLogoutDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#E3D9FF] px-2 text-xs" />
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-[#FAF8FF] p-3 text-center">
              <span className="text-2xl font-black text-[#5d2ed7]">{modalDays}</span>
              <span className="text-sm font-bold text-[#7F6EA6]"> / {modalSecond}</span>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => { setEditLoginDate(""); setEditLogoutDate(""); }} className="rounded-lg border px-3 py-1.5 text-xs">Clear</button>
              <button onClick={() => setCalcModalOpen(false)} className="rounded-lg bg-[#5d2ed7] px-4 py-1.5 text-xs font-bold text-white">Done</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}