import React, { useState, useEffect, useCallback } from "react";
import DashboardLayout from "../Admin/Layout";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  Package,
  Search,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function RentalActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Debounce Search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1); // Reset to page 1 on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch Activity Logs from Backend API
  const fetchActivityLogs = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        page: currentPage,
        limit: recordsPerPage,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      const url = `${API_BASE_URL}/api/activity-logs?${params.toString()}`;

      const res = await fetch(url, {
        headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      });
      const result = await res.json();

      if (result.success) {
        setLogs(result.logs || result.data || []);
        setTotalRecords(result.total || 0);
        setTotalPages(result.totalPages || 1);
      } else {
        setLogs([]);
        setTotalRecords(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Failed to load activity logs:", err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, recordsPerPage, debouncedSearch]);

  useEffect(() => {
    fetchActivityLogs();
  }, [fetchActivityLogs]);

  // Format display date: DD-MM-YYYY HH:mm:ss
  const formatDisplayDate = (dateVal) => {
    if (!dateVal) return "—";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${day}-${month}-${year} ${hours}:${minutes}`;
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#FAF8FF] px-4 py-5 md:px-6">
        <div className="mx-auto max-w-[1440px] space-y-4">

          {/* TOP FILTER & SEARCH BAR */}
          <div className="flex flex-wrap items-center gap-2.5 rounded-[14px] border border-[#E3D9FF] bg-white p-3.5 shadow-sm">

            {/* Global Search across all columns & created_at */}
            <div className="relative flex-1 min-w-[240px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7F6EA6]" />
              <input
                type="text"
                placeholder="Search logs by action, module, description, actor, or date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] pl-9 pr-8 text-[11px] font-bold text-[#22124D] placeholder:text-[#7F6EA6] outline-none transition focus:border-[#5d2ed7] focus:bg-white"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7F6EA6] hover:text-[#5d2ed7]"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={fetchActivityLogs}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E3D9FF] bg-white px-3 text-[10px] font-bold text-[#553E82] hover:bg-[#FAF8FF] hover:text-[#5d2ed7]"
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* ACTIVITY LOGS TABLE */}
          <div className="overflow-hidden rounded-[16px] border border-[#E3D9FF] bg-white p-3 shadow-[0_6px_22px_rgba(93,46,215,0.04)]">
            <div className="w-full overflow-x-auto">
              <table className="w-full border-separate border-spacing-x-2.5 border-spacing-y-2 text-left">
                <thead>
                  <tr className="text-white font-extrabold text-[13px]">
                    <th className="w-[180px] rounded-lg bg-[#5d2ed7] px-4 py-3 tracking-wide">
                      System Date
                    </th>
                    <th className="w-[160px] rounded-lg bg-[#5d2ed7] px-4 py-3 tracking-wide">
                      User Name
                    </th>
                    <th className="w-[140px] rounded-lg bg-[#5d2ed7] px-4 py-3 tracking-wide">
                      Module / Action
                    </th>
                    <th className="rounded-lg bg-[#5d2ed7] px-5 py-3 tracking-wide">
                      Activity Description
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="rounded-lg bg-[#FAF8FF] py-16 text-center text-xs font-bold text-[#553E82]">
                        <RefreshCw size={18} className="mx-auto mb-2 animate-spin text-[#5d2ed7]" />
                        Loading activity logs...
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="rounded-lg bg-[#FAF8FF] py-14 text-center text-xs font-bold text-[#7F6EA6]">
                        <Package size={22} className="mx-auto mb-2 text-[#9C8AC7]" />
                        No activity logs found.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.activity_id} className="text-[12px] font-medium text-[#22124D] transition-all hover:opacity-90">
                        {/* Column 1: Created At */}
                        <td className="whitespace-nowrap rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-4 py-3 font-bold text-[#553E82] align-middle">
                          {formatDisplayDate(log.created_at)}
                        </td>

                        {/* Column 2: Actor Name & Role */}
                        <td className="rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-4 py-3 align-middle">
                          <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#5d2ed7] border border-[#E3D9FF]">
                            {log.actor_name || "Admin"}
                          </span>
                          <span className="block text-[10px] font-semibold text-[#7F6EA6] mt-0.5">
                            Role: {log.actor_role || "admin"}
                          </span>
                        </td>

                        {/* Column 3: Module & Action */}
                        <td className="rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-4 py-3 align-middle">
                          <span className="font-extrabold text-[#22124D]">{log.module}</span>
                          <span className={`block mt-0.5 text-[10px] font-bold uppercase ${
                            log.action === 'CREATE' ? 'text-emerald-600' :
                            log.action === 'UPDATE' ? 'text-sky-600' : 'text-rose-600'
                          }`}>
                            {log.action}
                          </span>
                        </td>

                        {/* Column 4: Description */}
                        <td className="rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] px-5 py-3 align-middle leading-relaxed text-[#22124D]">
                          {log.description}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* SERVER-SIDE PAGINATION CONTROLS */}
            {!loading && totalRecords > 0 && (
              <div className="mt-3 flex flex-col items-center justify-between gap-2.5 border-t border-[#F3EFFF] bg-[#FAF8FF] px-3 py-2.5 sm:flex-row rounded-b-xl">
                <p className="text-[9.5px] font-medium text-[#7F6EA6]">
                  Showing{" "}
                  <span className="font-bold text-[#22124D]">
                    {Math.min((currentPage - 1) * recordsPerPage + 1, totalRecords)}
                  </span>{" "}
                  –{" "}
                  <span className="font-bold text-[#22124D]">
                    {Math.min(currentPage * recordsPerPage, totalRecords)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-[#22124D]">{totalRecords}</span> records
                </p>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white text-[#553E82] transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF] disabled:opacity-35"
                  >
                    <ChevronLeft size={13} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                    .map((page, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showEllipsis = prev && page - prev > 1;

                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && (
                            <span className="px-0.5 text-[9px] text-[#A697C7]">…</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`h-7 min-w-[28px] rounded-md border px-1.5 text-[9px] font-extrabold transition ${
                              currentPage === page
                                ? "border-[#5d2ed7] bg-[#5d2ed7] text-white shadow-sm"
                                : "border-[#E3D9FF] bg-white text-[#553E82] hover:bg-[#FAF8FF]"
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white text-[#553E82] transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF] disabled:opacity-35"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// import React, { useState, useEffect, useCallback } from "react";
// import DashboardLayout from "../Admin/Layout";
// import {
//   Activity,
//   ChevronLeft,
//   ChevronRight,
//   RefreshCw,
//   X,
//   Package,
//   Search,
// } from "lucide-react";

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// export default function RentalActivityLogs() {
//   const [logs, setLogs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [totalPages, setTotalPages] = useState(1);

//   // Filter States
//   const [searchTerm, setSearchTerm] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");

//   // Pagination States
//   const [currentPage, setCurrentPage] = useState(1);
//   const recordsPerPage = 10;

//   // Debounce Search input (300ms)
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setDebouncedSearch(searchTerm.trim());
//       setCurrentPage(1); // Reset to page 1 on new search
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   // Fetch Activity Logs from Backend API
//   const fetchActivityLogs = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = localStorage.getItem("token");
//       const params = new URLSearchParams({
//         page: currentPage,
//         limit: recordsPerPage,
//       });

//       if (debouncedSearch) {
//         params.set("search", debouncedSearch);
//       }

//       const url = `${API_BASE_URL}/api/activity-logs?${params.toString()}`;

//       const res = await fetch(url, {
//         headers: { ...(token && { Authorization: `Bearer ${token}` }) },
//       });
//       const result = await res.json();

//       if (result.success) {
//         setLogs(result.logs || result.data || []);
//         setTotalRecords(result.total || 0);
//         setTotalPages(result.totalPages || 1);
//       } else {
//         setLogs([]);
//         setTotalRecords(0);
//         setTotalPages(1);
//       }
//     } catch (err) {
//       console.error("Failed to load activity logs:", err);
//       setLogs([]);
//     } finally {
//       setLoading(false);
//     }
//   }, [currentPage, recordsPerPage, debouncedSearch]);

//   useEffect(() => {
//     fetchActivityLogs();
//   }, [fetchActivityLogs]);

//   // Format display date: DD-MM-YYYY HH:mm
//   const formatDisplayDate = (dateVal) => {
//     if (!dateVal) return "—";
//     const d = new Date(dateVal);
//     if (isNaN(d.getTime())) return String(dateVal);
//     const day = String(d.getDate()).padStart(2, "0");
//     const month = String(d.getMonth() + 1).padStart(2, "0");
//     const year = d.getFullYear();
//     const hours = String(d.getHours()).padStart(2, "0");
//     const minutes = String(d.getMinutes()).padStart(2, "0");
//     return `${day}-${month}-${year} ${hours}:${minutes}`;
//   };

//   return (
//     <DashboardLayout>
//       <div
//         className="min-h-screen bg-[#F4F8FC] px-4 py-5 md:px-6"
//         style={{
//           fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif",
//         }}
//       >
//         <div className="mx-auto max-w-[1480px] space-y-4">
//           {/* PAGE HEADER & SEARCH BAR */}
//           <div className="flex flex-col gap-3 rounded-2xl border border-[#E2ECF5] bg-white p-4 shadow-[0_4px_20px_rgba(0,74,143,0.035)] sm:flex-row sm:items-center sm:justify-between">
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#004A8F] to-[#009B63] text-white shadow-sm">
//                 <Activity size={19} strokeWidth={2.2} />
//               </div>
//               <div>
//                 <h1 className="text-[18px] font-extrabold tracking-tight text-[#0F2942]">
//                   System Activity Logs
//                 </h1>
//                 <p className="text-[11px] font-medium text-[#52657A]">
//                   Audit trail of equipment rentals, updates &amp; operator
//                   actions
//                 </p>
//               </div>
//             </div>

//             <div className="flex flex-wrap items-center gap-2.5 sm:flex-1 sm:justify-end">
//               {/* Global Search across all columns & created_at */}
//               <div className="relative min-w-[240px] flex-1 sm:max-w-[380px]">
//                 <Search
//                   size={14}
//                   className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7A8FA6]"
//                 />
//                 <input
//                   type="text"
//                   placeholder="Search logs by action, module, description, actor, or date..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="h-9 w-full rounded-xl border border-[#DCE7F2] bg-[#F2F7FC] pl-9 pr-8 text-[11.5px] font-semibold text-[#0F2942] placeholder:font-normal placeholder:text-[#8399B0] outline-none transition hover:border-[#BFD7ED] focus:border-[#0066B3] focus:bg-white focus:ring-3 focus:ring-[#0066B3]/10"
//                 />
//                 {searchTerm && (
//                   <button
//                     type="button"
//                     onClick={() => setSearchTerm("")}
//                     className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7E91] hover:text-[#004A8F]"
//                     aria-label="Clear search"
//                   >
//                     <X size={13} />
//                   </button>
//                 )}
//               </div>

//               {/* Refresh Button */}
//               <button
//                 type="button"
//                 onClick={fetchActivityLogs}
//                 disabled={loading}
//                 className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DCE8F2] bg-white px-3.5 text-[11px] font-bold text-[#1E354D] shadow-xs transition hover:border-[#0066B3] hover:bg-[#F5F9FD] hover:text-[#004A8F] disabled:opacity-50"
//               >
//                 <RefreshCw
//                   size={13}
//                   className={loading ? "animate-spin text-[#0066B3]" : ""}
//                 />
//                 <span>Refresh</span>
//               </button>
//             </div>
//           </div>

//           {/* ACTIVITY LOGS TABLE */}
//           <div className="overflow-hidden rounded-2xl border border-[#E2ECF5] bg-white p-3.5 shadow-[0_4px_20px_rgba(0,74,143,0.035)]">
//             <div className="w-full overflow-x-auto">
//               <table className="w-full border-separate border-spacing-x-2.5 border-spacing-y-2 text-left">
//                 <thead>
//                   <tr className="text-[12px] font-extrabold text-white">
//                     <th className="w-[180px] rounded-xl bg-gradient-to-r from-[#004A8F] to-[#0059AB] px-4 py-3 tracking-wide">
//                       System Date
//                     </th>
//                     <th className="w-[175px] rounded-xl bg-gradient-to-r from-[#0059AB] to-[#0066B3] px-4 py-3 tracking-wide">
//                       User Name
//                     </th>
//                     <th className="w-[155px] rounded-xl bg-gradient-to-r from-[#0066B3] to-[#00808B] px-4 py-3 tracking-wide">
//                       Module / Action
//                     </th>
//                     <th className="rounded-xl bg-gradient-to-r from-[#00808B] to-[#009B63] px-5 py-3 tracking-wide">
//                       Activity Description
//                     </th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {loading ? (
//                     <tr>
//                       <td
//                         colSpan={4}
//                         className="rounded-xl bg-[#F8FBFE] py-16 text-center text-xs font-bold text-[#1E354D]"
//                       >
//                         <RefreshCw
//                           size={19}
//                           className="mx-auto mb-2 animate-spin text-[#0066B3]"
//                         />
//                         Loading activity logs...
//                       </td>
//                     </tr>
//                   ) : logs.length === 0 ? (
//                     <tr>
//                       <td
//                         colSpan={4}
//                         className="rounded-xl bg-[#F8FBFE] py-14 text-center text-xs font-bold text-[#6B7E91]"
//                       >
//                         <Package
//                           size={22}
//                           className="mx-auto mb-2 text-[#7A8FA6]"
//                         />
//                         No activity logs found.
//                       </td>
//                     </tr>
//                   ) : (
//                     logs.map((log) => (
//                       <tr
//                         key={log.activity_id}
//                         className="text-[12px] font-medium text-[#0F2942] transition-all hover:opacity-95"
//                       >
//                         {/* Column 1: Created At */}
//                         <td className="whitespace-nowrap rounded-xl border border-[#DCE8F2] bg-[#F8FBFE] px-4 py-3 align-middle font-bold text-[#1E354D]">
//                           {formatDisplayDate(log.created_at)}
//                         </td>

//                         {/* Column 2: Actor Name & Role */}
//                         <td className="rounded-xl border border-[#DCE8F2] bg-[#F8FBFE] px-4 py-3 align-middle">
//                           <span className="inline-flex items-center rounded-lg border border-[#CDE3F5] bg-[#EAF3FB] px-2.5 py-0.5 text-[11px] font-extrabold text-[#004A8F]">
//                             {log.actor_name || "Admin"}
//                           </span>
//                           <span className="mt-1 block text-[10px] font-semibold capitalize text-[#6B7E91]">
//                             Role: {log.actor_role || "admin"}
//                           </span>
//                         </td>

//                         {/* Column 3: Module & Action */}
//                         <td className="rounded-xl border border-[#DCE8F2] bg-[#F8FBFE] px-4 py-3 align-middle">
//                           <span className="font-extrabold text-[#0F2942]">
//                             {log.module}
//                           </span>
//                           <span
//                             className={`mt-0.5 block text-[10px] font-extrabold uppercase tracking-wider ${
//                               log.action === "CREATE"
//                                 ? "text-[#009B63]"
//                                 : log.action === "UPDATE"
//                                   ? "text-[#0066B3]"
//                                   : "text-rose-600"
//                             }`}
//                           >
//                             {log.action}
//                           </span>
//                         </td>

//                         {/* Column 4: Description */}
//                         <td className="rounded-xl border border-[#DCE8F2] bg-[#F8FBFE] px-5 py-3 align-middle leading-relaxed text-[#1E354D]">
//                           {log.description}
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* SERVER-SIDE PAGINATION CONTROLS */}
//             {!loading && totalRecords > 0 && (
//               <div className="mt-3 flex flex-col items-center justify-between gap-2.5 rounded-xl border-t border-[#EEF4FA] bg-[#F8FBFE] px-4 py-2.5 sm:flex-row">
//                 <p className="text-[10.5px] font-medium text-[#6B7E91]">
//                   Showing{" "}
//                   <span className="font-bold text-[#0F2942]">
//                     {Math.min(
//                       (currentPage - 1) * recordsPerPage + 1,
//                       totalRecords,
//                     )}
//                   </span>{" "}
//                   –{" "}
//                   <span className="font-bold text-[#0F2942]">
//                     {Math.min(currentPage * recordsPerPage, totalRecords)}
//                   </span>{" "}
//                   of{" "}
//                   <span className="font-bold text-[#0F2942]">
//                     {totalRecords}
//                   </span>{" "}
//                   records
//                 </p>

//                 <div className="flex items-center gap-1">
//                   <button
//                     type="button"
//                     disabled={currentPage === 1}
//                     onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
//                     className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE8F2] bg-white text-[#1E354D] transition hover:border-[#0066B3] hover:bg-[#EAF3FB] disabled:opacity-35"
//                     aria-label="Previous page"
//                   >
//                     <ChevronLeft size={13} />
//                   </button>

//                   {Array.from({ length: totalPages }, (_, i) => i + 1)
//                     .filter(
//                       (page) =>
//                         page === 1 ||
//                         page === totalPages ||
//                         Math.abs(page - currentPage) <= 1,
//                     )
//                     .map((page, idx, arr) => {
//                       const prev = arr[idx - 1];
//                       const showEllipsis = prev && page - prev > 1;

//                       return (
//                         <React.Fragment key={page}>
//                           {showEllipsis && (
//                             <span className="px-0.5 text-[10px] text-[#8399B0]">
//                               …
//                             </span>
//                           )}
//                           <button
//                             type="button"
//                             onClick={() => setCurrentPage(page)}
//                             className={`h-7 min-w-[28px] rounded-lg border px-1.5 text-[10px] font-extrabold transition ${
//                               currentPage === page
//                                 ? "border-[#004A8F] bg-[#004A8F] text-white shadow-xs"
//                                 : "border-[#DCE8F2] bg-white text-[#1E354D] hover:bg-[#EAF3FB]"
//                             }`}
//                           >
//                             {page}
//                           </button>
//                         </React.Fragment>
//                       );
//                     })}

//                   <button
//                     type="button"
//                     disabled={currentPage === totalPages}
//                     onClick={() =>
//                       setCurrentPage((p) => Math.min(p + 1, totalPages))
//                     }
//                     className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE8F2] bg-white text-[#1E354D] transition hover:border-[#0066B3] hover:bg-[#EAF3FB] disabled:opacity-35"
//                     aria-label="Next page"
//                   >
//                     <ChevronRight size={13} />
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }
