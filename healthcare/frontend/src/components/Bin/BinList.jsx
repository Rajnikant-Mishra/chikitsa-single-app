import React, { useState, useEffect, useCallback, useMemo } from "react";
import DashboardLayout from "../Admin/Layout";
import { useNavigate } from "react-router-dom";
import {
  RotateCcw,
  Search,
  RefreshCw,
  ArchiveRestore,
  Trash2,
  Calendar,
  Building2,
  UserRound,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Clock,
  PackageCheck,
  CheckCircle2,
} from "lucide-react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function RentalTrashList() {
  const navigate = useNavigate();
  const [deletedRentals, setDeletedRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState(null);
  const [bulkRestoring, setBulkRestoring] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch only soft-deleted rentals
  const fetchDeletedRentals = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);

      const query = params.toString();
      const res = await fetch(
        `${API_BASE_URL}/api/rentals/with-deleted${query ? `?${query}` : ""}`,
        {
          headers: { ...(token && { Authorization: `Bearer ${token}` }) },
        }
      );
      const result = await res.json();

      if (result.success && Array.isArray(result.data)) {
        // Filter specifically for soft-deleted items (where deleted_at / deletedAt is present)
        const trashed = result.data.filter(
          (item) => item.deleted_at || item.deletedAt
        );
        setDeletedRentals(trashed);
      } else {
        setDeletedRentals([]);
      }
    } catch (err) {
      console.error("Error fetching soft-deleted rentals:", err);
      setDeletedRentals([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    fetchDeletedRentals();
  }, [fetchDeletedRentals]);

  // Handle single record restore
  const handleRestore = async (rentalId, patientName = "") => {
    const isConfirmed = window.confirm(
      `Are you sure you want to restore requisition #${rentalId} for "${patientName || "Unknown"}"?`
    );
    if (!isConfirmed) return;

    setRestoringId(rentalId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/rentals/${rentalId}/restore`, {
        method: "POST",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
          "Content-Type": "application/json",
        },
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || "Failed to restore rental record.");
      }

      setDeletedRentals((prev) =>
        prev.filter((item) => item.rental_id !== rentalId)
      );
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(rentalId);
        return next;
      });
    } catch (err) {
      console.error("Restore failed:", err);
      alert(`Error restoring record: ${err.message}`);
    } finally {
      setRestoringId(null);
    }
  };

  // Bulk restore selected records
  const handleBulkRestore = async () => {
    if (selectedIds.size === 0) return;

    const isConfirmed = window.confirm(
      `Are you sure you want to restore ${selectedIds.size} selected records back to the active master list?`
    );
    if (!isConfirmed) return;

    setBulkRestoring(true);
    const token = localStorage.getItem("token");
    const failedIds = [];

    for (const id of selectedIds) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/rentals/${id}/restore`, {
          method: "POST",
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) failedIds.push(id);
      } catch {
        failedIds.push(id);
      }
    }

    setBulkRestoring(false);

    if (failedIds.length > 0) {
      alert(`Failed to restore ${failedIds.length} item(s). Refreshing records.`);
    }

    setSelectedIds(new Set());
    fetchDeletedRentals();
  };

  // Row selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIds = new Set(currentRecords.map((r) => r.rental_id));
      setSelectedIds(allIds);
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleToggleRow = (rentalId) => {
    setSelectedIds((prev) => {
      const updated = new Set(prev);
      if (updated.has(rentalId)) {
        updated.delete(rentalId);
      } else {
        updated.add(rentalId);
      }
      return updated;
    });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Pagination calculation
  const totalPages = Math.ceil(deletedRentals.length / recordsPerPage) || 1;
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = useMemo(
    () => deletedRentals.slice(indexOfFirstRecord, indexOfLastRecord),
    [deletedRentals, indexOfFirstRecord, indexOfLastRecord]
  );

  const isAllCurrentSelected =
    currentRecords.length > 0 &&
    currentRecords.every((r) => selectedIds.has(r.rental_id));

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#FAF8FF] px-3 py-4 sm:px-5 lg:px-6">
        <div className="mx-auto w-full max-w-[1540px] space-y-4">

          {/* TOP CARD */}
          <section className="relative overflow-hidden rounded-[20px] border border-rose-100 bg-white p-4 shadow-[0_8px_30px_rgba(244,63,94,0.06)] sm:p-6">
            <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-rose-50 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 left-1/4 h-36 w-36 rounded-full bg-purple-50 blur-2xl" />

            <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/rentals")}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D9FF] bg-white text-[#553E82] shadow-sm transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF]"
                  title="Back to Master List"
                >
                  <ArrowLeft size={17} />
                </button>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-[0_8px_20px_rgba(244,63,94,0.25)]">
                  <ArchiveRestore size={19} />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-rose-600">
                      Archive & Recovery
                    </span>
                    <span className="h-1 w-1 rounded-full bg-rose-300" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#7F6EA6]">
                      Soft-Deleted Records
                    </span>
                  </div>
                  <h1 className="text-[18px] font-extrabold text-[#22124D] sm:text-[21px]">
                    Rental Trash Bin
                  </h1>
                </div>
              </div>

              {/* ACTION TOOLBAR */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedIds.size > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkRestore}
                    disabled={bulkRestoring}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-[10px] font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <RotateCcw
                      size={13}
                      className={bulkRestoring ? "animate-spin" : ""}
                    />
                    Restore Selected ({selectedIds.size})
                  </button>
                )}

                <div className="relative min-w-[220px]">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9C8AC7]"
                  />
                  <input
                    type="text"
                    placeholder="Search deleted records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[#E3D9FF] bg-[#FAF8FF] pl-8 pr-3 text-[10.5px] font-semibold text-[#22124D] outline-none transition placeholder:text-[#A697C7] focus:border-[#5d2ed7] focus:bg-white"
                  />
                </div>

                <button
                  type="button"
                  onClick={fetchDeletedRentals}
                  disabled={loading}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E3D9FF] bg-white px-3 text-[10px] font-bold text-[#553E82] shadow-sm transition hover:border-[#D3C4FC] hover:bg-[#FAF8FF] disabled:opacity-50"
                >
                  <RefreshCw
                    size={13}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>
            </div>
          </section>

          {/* MAIN DATA TABLE */}
          <section className="overflow-hidden rounded-[16px] border border-[#E3D9FF] bg-white shadow-[0_6px_22px_rgba(93,46,215,0.03)]">
            <div className="flex items-center justify-between border-b border-[#F3EFFF] bg-[#FAF8FF] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-rose-100 text-rose-600">
                  <Trash2 size={11} />
                </span>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#553E82]">
                  Archived Requisitions
                </p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[8.5px] font-extrabold text-[#7F6EA6] ring-1 ring-[#E3D9FF]">
                  {deletedRentals.length} item{deletedRentals.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-[#7F6EA6]">
                <ShieldAlert size={12} className="text-amber-500" />
                Records here can be restored back to the master list safely at any time
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <RefreshCw size={20} className="animate-spin text-rose-500" />
                <p className="mt-3 text-[11px] font-bold text-[#22124D]">
                  Loading deleted requisitions…
                </p>
              </div>
            ) : deletedRentals.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                  <PackageCheck size={22} />
                </div>
                <h3 className="mt-3 text-[13px] font-extrabold text-[#22124D]">
                  Trash bin is completely clean
                </h3>
                <p className="mt-1 max-w-sm text-[9.5px] text-[#7F6EA6]">
                  No soft-deleted rental requisitions found. Any deleted items will appear here for recovery.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#F3EFFF] bg-white text-[8.5px] font-extrabold uppercase tracking-wider text-[#7F6EA6]">
                        <th className="w-10 px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={isAllCurrentSelected}
                            onChange={handleSelectAll}
                            className="h-3.5 w-3.5 rounded border-[#E3D9FF] accent-[#5d2ed7] cursor-pointer"
                          />
                        </th>
                        <th className="px-3 py-3">Req ID / Device</th>
                        <th className="px-4 py-3">Patient / Care Center</th>
                        <th className="px-3 py-3">Bed No.</th>
                        <th className="px-3 py-3">Original Dates</th>
                        <th className="px-3 py-3">Deleted On</th>
                        <th className="px-4 py-3 text-right">Quick Restore</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F3EFFF]">
                      {currentRecords.map((rental) => {
                        const isSelected = selectedIds.has(rental.rental_id);
                        const isRestoring = restoringId === rental.rental_id;
                        const deviceName =
                          rental.device?.device_name || "Medical Asset";

                        return (
                          <tr
                            key={rental.rental_id}
                            className={`transition-colors ${
                              isSelected
                                ? "bg-purple-50/40"
                                : "hover:bg-[#FAF8FF]"
                            }`}
                          >
                            {/* Checkbox */}
                            <td className="px-4 py-3 text-center align-middle">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleToggleRow(rental.rental_id)}
                                className="h-3.5 w-3.5 rounded border-[#E3D9FF] accent-[#5d2ed7] cursor-pointer"
                              />
                            </td>

                            {/* Requisition & Asset */}
                            <td className="px-3 py-3 align-middle">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex h-6 min-w-[36px] items-center justify-center rounded bg-slate-100 font-mono text-[9px] font-extrabold text-slate-700">
                                  #{rental.rental_id}
                                </span>
                                <div>
                                  <p className="max-w-[200px] truncate text-[11px] font-bold text-[#22124D]">
                                    {deviceName}
                                  </p>
                                  <p className="text-[8px] font-semibold text-[#8B7BB5]">
                                    {rental.unit_type || "Standard"} · {rental.deal_type || "N/A"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Patient & Care Center */}
                            <td className="px-4 py-3 align-middle">
                              <div className="flex items-center gap-2">
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF8FF] text-[#7F6EA6] border border-[#E3D9FF]">
                                  <UserRound size={12} />
                                </div>
                                <div className="min-w-0">
                                  <p className="max-w-[170px] truncate text-[10.5px] font-bold text-[#22124D]">
                                    {rental.patient_name || "N/A"}
                                  </p>
                                  {(rental.carecenter?.carecenter_name ||
                                    rental.careCenter?.carecenter_name) && (
                                    <p className="flex max-w-[170px] items-center gap-1 truncate text-[8px] font-medium text-[#7F6EA6]">
                                      <Building2 size={8} />
                                      {rental.carecenter?.carecenter_name ||
                                        rental.careCenter?.carecenter_name}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Bed No */}
                            <td className="px-3 py-3 align-middle">
                              <span className="inline-flex rounded border border-[#E3D9FF] bg-[#FAF8FF] px-2 py-0.5 text-[9px] font-semibold text-[#553E82]">
                                {rental.care_bed_no || "—"}
                              </span>
                            </td>

                            {/* Dates */}
                            <td className="px-3 py-3 align-middle">
                              <div className="space-y-0.5 text-[8.5px]">
                                <div className="flex items-center gap-1 text-[#553E82]">
                                  <Calendar size={9} className="text-[#9C8AC7]" />
                                  <span>In: {rental.login_date?.slice(0, 10) || "—"}</span>
                                </div>
                                <div className="flex items-center gap-1 text-[#7F6EA6]">
                                  <Calendar size={9} className="text-[#9C8AC7]" />
                                  <span>Out: {rental.login_out_date?.slice(0, 10) || "—"}</span>
                                </div>
                              </div>
                            </td>

                            {/* Deleted At */}
                            <td className="px-3 py-3 align-middle">
                              <div className="inline-flex items-center gap-1.5 rounded-md border border-rose-100 bg-rose-50/70 px-2 py-1 text-[9px] font-semibold text-rose-700">
                                <Clock size={10} className="shrink-0" />
                                {formatDateTime(rental.deleted_at || rental.deletedAt)}
                              </div>
                            </td>

                            {/* Restore Action */}
                            <td className="px-4 py-3 text-right align-middle">
                              <button
                                type="button"
                                onClick={() =>
                                  handleRestore(rental.rental_id, rental.patient_name)
                                }
                                disabled={isRestoring || bulkRestoring}
                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-[9.5px] font-extrabold text-emerald-700 transition hover:bg-emerald-100 active:scale-95 disabled:opacity-50"
                                title="Restore this record back to active master"
                              >
                                <RotateCcw
                                  size={11}
                                  className={isRestoring ? "animate-spin" : ""}
                                />
                                {isRestoring ? "Restoring…" : "Restore"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION BAR */}
                <div className="flex flex-col items-center justify-between gap-2.5 border-t border-[#F3EFFF] bg-[#FAF8FF] px-4 py-2.5 sm:flex-row">
                  <p className="text-[9px] font-medium text-[#7F6EA6]">
                    Showing{" "}
                    <span className="font-bold text-[#22124D]">
                      {indexOfFirstRecord + 1}
                    </span>{" "}
                    –{" "}
                    <span className="font-bold text-[#22124D]">
                      {Math.min(indexOfLastRecord, deletedRentals.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-[#22124D]">
                      {deletedRentals.length}
                    </span>{" "}
                    archived records
                  </p>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      disabled={currentPage === 1}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white text-[#553E82] transition hover:border-[#D3C4FC] disabled:opacity-35"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <span className="px-2 text-[9px] font-bold text-[#553E82]">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(p + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E3D9FF] bg-white text-[#553E82] transition hover:border-[#D3C4FC] disabled:opacity-35"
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
    </DashboardLayout>
  );
}

// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import DashboardLayout from "../Admin/Layout";
// import { useNavigate } from "react-router-dom";
// import {
//   RotateCcw,
//   Search,
//   RefreshCw,
//   ArchiveRestore,
//   Trash2,
//   Calendar,
//   Building2,
//   UserRound,
//   ArrowLeft,
//   ChevronLeft,
//   ChevronRight,
//   ShieldAlert,
//   Clock,
//   PackageCheck,
// } from "lucide-react";

// const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// export default function RentalTrashList() {
//   const navigate = useNavigate();
//   const [deletedRentals, setDeletedRentals] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [restoringId, setRestoringId] = useState(null);
//   const [bulkRestoring, setBulkRestoring] = useState(false);
//   const [selectedIds, setSelectedIds] = useState(new Set());
//   const [searchTerm, setSearchTerm] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");

//   // Pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const recordsPerPage = 10;

//   // Debounce search
//   useEffect(() => {
//     const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
//     return () => clearTimeout(timer);
//   }, [searchTerm]);

//   // Fetch only soft-deleted rentals
//   const fetchDeletedRentals = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = localStorage.getItem("token");
//       const params = new URLSearchParams();
//       if (debouncedSearch) params.set("search", debouncedSearch);

//       const query = params.toString();
//       const res = await fetch(
//         `${API_BASE_URL}/api/rentals/with-deleted${query ? `?${query}` : ""}`,
//         {
//           headers: { ...(token && { Authorization: `Bearer ${token}` }) },
//         },
//       );
//       const result = await res.json();

//       if (result.success && Array.isArray(result.data)) {
//         // Filter specifically for soft-deleted items (where deleted_at / deletedAt is present)
//         const trashed = result.data.filter(
//           (item) => item.deleted_at || item.deletedAt,
//         );
//         setDeletedRentals(trashed);
//       } else {
//         setDeletedRentals([]);
//       }
//     } catch (err) {
//       console.error("Error fetching soft-deleted rentals:", err);
//       setDeletedRentals([]);
//     } finally {
//       setLoading(false);
//     }
//   }, [debouncedSearch]);

//   useEffect(() => {
//     fetchDeletedRentals();
//   }, [fetchDeletedRentals]);

//   // Handle single record restore
//   const handleRestore = async (rentalId, patientName = "") => {
//     const isConfirmed = window.confirm(
//       `Are you sure you want to restore requisition #${rentalId} for "${patientName || "Unknown"}"?`,
//     );
//     if (!isConfirmed) return;

//     setRestoringId(rentalId);
//     try {
//       const token = localStorage.getItem("token");
//       const res = await fetch(
//         `${API_BASE_URL}/api/rentals/${rentalId}/restore`,
//         {
//           method: "POST",
//           headers: {
//             ...(token && { Authorization: `Bearer ${token}` }),
//             "Content-Type": "application/json",
//           },
//         },
//       );

//       const result = await res.json();
//       if (!res.ok) {
//         throw new Error(result.message || "Failed to restore rental record.");
//       }

//       setDeletedRentals((prev) =>
//         prev.filter((item) => item.rental_id !== rentalId),
//       );
//       setSelectedIds((prev) => {
//         const next = new Set(prev);
//         next.delete(rentalId);
//         return next;
//       });
//     } catch (err) {
//       console.error("Restore failed:", err);
//       alert(`Error restoring record: ${err.message}`);
//     } finally {
//       setRestoringId(null);
//     }
//   };

//   // Bulk restore selected records
//   const handleBulkRestore = async () => {
//     if (selectedIds.size === 0) return;

//     const isConfirmed = window.confirm(
//       `Are you sure you want to restore ${selectedIds.size} selected records back to the active master list?`,
//     );
//     if (!isConfirmed) return;

//     setBulkRestoring(true);
//     const token = localStorage.getItem("token");
//     const failedIds = [];

//     for (const id of selectedIds) {
//       try {
//         const res = await fetch(`${API_BASE_URL}/api/rentals/${id}/restore`, {
//           method: "POST",
//           headers: {
//             ...(token && { Authorization: `Bearer ${token}` }),
//             "Content-Type": "application/json",
//           },
//         });
//         if (!res.ok) failedIds.push(id);
//       } catch {
//         failedIds.push(id);
//       }
//     }

//     setBulkRestoring(false);

//     if (failedIds.length > 0) {
//       alert(
//         `Failed to restore ${failedIds.length} item(s). Refreshing records.`,
//       );
//     }

//     setSelectedIds(new Set());
//     fetchDeletedRentals();
//   };

//   // Row selection handlers
//   const handleSelectAll = (e) => {
//     if (e.target.checked) {
//       const allIds = new Set(currentRecords.map((r) => r.rental_id));
//       setSelectedIds(allIds);
//     } else {
//       setSelectedIds(new Set());
//     }
//   };

//   const handleToggleRow = (rentalId) => {
//     setSelectedIds((prev) => {
//       const updated = new Set(prev);
//       if (updated.has(rentalId)) {
//         updated.delete(rentalId);
//       } else {
//         updated.add(rentalId);
//       }
//       return updated;
//     });
//   };

//   const formatDateTime = (dateStr) => {
//     if (!dateStr) return "—";
//     const d = new Date(dateStr);
//     if (isNaN(d.getTime())) return dateStr;
//     return d.toLocaleString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   };

//   // Pagination calculation
//   const totalPages = Math.ceil(deletedRentals.length / recordsPerPage) || 1;
//   const indexOfLastRecord = currentPage * recordsPerPage;
//   const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
//   const currentRecords = useMemo(
//     () => deletedRentals.slice(indexOfFirstRecord, indexOfLastRecord),
//     [deletedRentals, indexOfFirstRecord, indexOfLastRecord],
//   );

//   const isAllCurrentSelected =
//     currentRecords.length > 0 &&
//     currentRecords.every((r) => selectedIds.has(r.rental_id));

//   return (
//     <DashboardLayout>
//       <div
//         className="min-h-screen bg-[#F4F8FC] px-3 py-5 sm:px-6"
//         style={{
//           fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif",
//         }}
//       >
//         <div className="mx-auto w-full max-w-[1520px] space-y-4">
//           {/* TOP CARD */}
//           <section className="relative overflow-hidden rounded-2xl border border-[#E2ECF5] bg-white p-4 shadow-[0_4px_20px_rgba(0,74,143,0.04)] sm:p-5">
//             <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-[#0066B3]/[0.05] blur-3xl" />
//             <div className="pointer-events-none absolute -bottom-10 left-1/4 h-36 w-36 rounded-full bg-[#009B63]/[0.05] blur-2xl" />

//             <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//               <div className="flex items-center gap-3.5">
//                 <button
//                   type="button"
//                   onClick={() => navigate("/rental-master")}
//                   className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE8F2] bg-white text-[#1E354D] shadow-xs transition hover:border-[#0066B3] hover:bg-[#EAF3FB] hover:text-[#004A8F]"
//                   title="Back to Master List"
//                 >
//                   <ArrowLeft size={17} />
//                 </button>

//                 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#004A8F] to-[#009B63] text-white shadow-sm">
//                   <ArchiveRestore size={19} />
//                 </div>

//                 <div>
//                   <div className="flex items-center gap-1.5">
//                     <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#009B63]">
//                       Archive &amp; Recovery
//                     </span>
//                     <span className="h-1 w-1 rounded-full bg-[#BFD7ED]" />
//                     <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#52657A]">
//                       Soft-Deleted Records
//                     </span>
//                   </div>
//                   <h1 className="text-[19px] font-extrabold text-[#0F2942] sm:text-[22px]">
//                     Rental Trash Bin
//                   </h1>
//                 </div>
//               </div>

//               {/* ACTION TOOLBAR */}
//               <div className="flex flex-wrap items-center gap-2.5">
//                 {selectedIds.size > 0 && (
//                   <button
//                     type="button"
//                     onClick={handleBulkRestore}
//                     disabled={bulkRestoring}
//                     className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#009B63] px-3.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#008253] disabled:opacity-50"
//                   >
//                     <RotateCcw
//                       size={13}
//                       className={bulkRestoring ? "animate-spin" : ""}
//                     />
//                     Restore Selected ({selectedIds.size})
//                   </button>
//                 )}

//                 <div className="relative min-w-[230px]">
//                   <Search
//                     size={14}
//                     className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7A8FA6]"
//                   />
//                   <input
//                     type="text"
//                     placeholder="Search deleted records..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="h-9 w-full rounded-xl border border-[#DCE7F2] bg-[#F2F7FC] pl-8 pr-3 text-[11.5px] font-semibold text-[#0F2942] outline-none transition placeholder:text-[#8399B0] focus:border-[#0066B3] focus:bg-white focus:ring-3 focus:ring-[#0066B3]/10"
//                   />
//                 </div>

//                 <button
//                   type="button"
//                   onClick={fetchDeletedRentals}
//                   disabled={loading}
//                   className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#DCE8F2] bg-white px-3.5 text-[11px] font-bold text-[#1E354D] shadow-xs transition hover:border-[#0066B3] hover:bg-[#F5F9FD] hover:text-[#004A8F] disabled:opacity-50"
//                 >
//                   <RefreshCw
//                     size={13}
//                     className={loading ? "animate-spin text-[#0066B3]" : ""}
//                   />
//                   Refresh
//                 </button>
//               </div>
//             </div>
//           </section>

//           {/* MAIN DATA TABLE */}
//           <section className="overflow-hidden rounded-2xl border border-[#E2ECF5] bg-white shadow-[0_4px_20px_rgba(0,74,143,0.035)]">
//             <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF4FA] bg-[#F8FBFE] px-4 py-3">
//               <div className="flex items-center gap-2">
//                 <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
//                   <Trash2 size={12} />
//                 </span>
//                 <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F2942]">
//                   Archived Requisitions
//                 </p>
//                 <span className="rounded-full border border-[#CDE3F5] bg-[#EAF3FB] px-2.5 py-0.5 text-[10px] font-extrabold text-[#004A8F]">
//                   {deletedRentals.length} item
//                   {deletedRentals.length !== 1 ? "s" : ""}
//                 </span>
//               </div>

//               <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#52657A]">
//                 <ShieldAlert size={13} className="text-[#009B63]" />
//                 Records here can be restored back to the master list safely at
//                 any time
//               </div>
//             </div>

//             {loading ? (
//               <div className="flex flex-col items-center justify-center py-20">
//                 <RefreshCw size={20} className="animate-spin text-[#0066B3]" />
//                 <p className="mt-3 text-[12px] font-bold text-[#0F2942]">
//                   Loading deleted requisitions…
//                 </p>
//               </div>
//             ) : deletedRentals.length === 0 ? (
//               <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
//                 <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BFEAD8] bg-[#E7F7F0] text-[#009B63]">
//                   <PackageCheck size={22} />
//                 </div>
//                 <h3 className="mt-3 text-[13.5px] font-extrabold text-[#0F2942]">
//                   Trash bin is completely clean
//                 </h3>
//                 <p className="mt-1 max-w-sm text-[11px] text-[#6B7E91]">
//                   No soft-deleted rental requisitions found. Any deleted items
//                   will appear here for recovery.
//                 </p>
//               </div>
//             ) : (
//               <>
//                 <div className="overflow-x-auto">
//                   <table className="w-full min-w-[950px] border-collapse text-left">
//                     <thead>
//                       <tr className="border-b border-[#EEF4FA] bg-[#F8FBFE] text-[10px] font-extrabold uppercase tracking-wider text-[#6B7E91]">
//                         <th className="w-10 px-4 py-3 text-center">
//                           <input
//                             type="checkbox"
//                             checked={isAllCurrentSelected}
//                             onChange={handleSelectAll}
//                             className="h-3.5 w-3.5 cursor-pointer rounded border-[#DCE8F2] accent-[#004A8F]"
//                           />
//                         </th>
//                         <th className="px-3 py-3">Req ID / Device</th>
//                         <th className="px-4 py-3">Patient / Care Center</th>
//                         <th className="px-3 py-3">Bed No.</th>
//                         <th className="px-3 py-3">Original Dates</th>
//                         <th className="px-3 py-3">Deleted On</th>
//                         <th className="px-4 py-3 text-right">Quick Restore</th>
//                       </tr>
//                     </thead>

//                     <tbody className="divide-y divide-[#F0F5FA]">
//                       {currentRecords.map((rental) => {
//                         const isSelected = selectedIds.has(rental.rental_id);
//                         const isRestoring = restoringId === rental.rental_id;
//                         const deviceName =
//                           rental.device?.device_name || "Medical Asset";

//                         return (
//                           <tr
//                             key={rental.rental_id}
//                             className={`transition-colors ${
//                               isSelected
//                                 ? "bg-[#EAF3FB]/70"
//                                 : "hover:bg-[#F5F9FD]"
//                             }`}
//                           >
//                             {/* Checkbox */}
//                             <td className="px-4 py-3 text-center align-middle">
//                               <input
//                                 type="checkbox"
//                                 checked={isSelected}
//                                 onChange={() =>
//                                   handleToggleRow(rental.rental_id)
//                                 }
//                                 className="h-3.5 w-3.5 cursor-pointer rounded border-[#DCE8F2] accent-[#004A8F]"
//                               />
//                             </td>

//                             {/* Requisition & Asset */}
//                             <td className="px-3 py-3 align-middle">
//                               <div className="flex items-center gap-2.5">
//                                 <span className="inline-flex h-6 min-w-[38px] items-center justify-center rounded-md border border-[#CDE3F5] bg-[#EAF3FB] px-1.5 font-mono text-[10px] font-extrabold text-[#004A8F]">
//                                   #{rental.rental_id}
//                                 </span>
//                                 <div>
//                                   <p className="max-w-[200px] truncate text-[12px] font-bold text-[#0F2942]">
//                                     {deviceName}
//                                   </p>
//                                   <p className="text-[9.5px] font-semibold text-[#6B7E91]">
//                                     {rental.unit_type || "Standard"} ·{" "}
//                                     {rental.deal_type || "N/A"}
//                                   </p>
//                                 </div>
//                               </div>
//                             </td>

//                             {/* Patient & Care Center */}
//                             <td className="px-4 py-3 align-middle">
//                               <div className="flex items-center gap-2.5">
//                                 <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DCE8F2] bg-[#F2F7FC] text-[#004A8F]">
//                                   <UserRound size={12} />
//                                 </div>
//                                 <div className="min-w-0">
//                                   <p className="max-w-[170px] truncate text-[11.5px] font-bold text-[#0F2942]">
//                                     {rental.patient_name || "N/A"}
//                                   </p>
//                                   {(rental.carecenter?.carecenter_name ||
//                                     rental.careCenter?.carecenter_name) && (
//                                     <p className="flex max-w-[170px] items-center gap-1 truncate text-[9.5px] font-medium text-[#52657A]">
//                                       <Building2
//                                         size={9}
//                                         className="shrink-0 text-[#009B63]"
//                                       />
//                                       {rental.carecenter?.carecenter_name ||
//                                         rental.careCenter?.carecenter_name}
//                                     </p>
//                                   )}
//                                 </div>
//                               </div>
//                             </td>

//                             {/* Bed No */}
//                             <td className="px-3 py-3 align-middle">
//                               <span className="inline-flex rounded-md border border-[#DCE8F2] bg-[#F8FBFE] px-2 py-0.5 text-[10px] font-semibold text-[#1E354D]">
//                                 {rental.care_bed_no || "—"}
//                               </span>
//                             </td>

//                             {/* Dates */}
//                             <td className="px-3 py-3 align-middle">
//                               <div className="space-y-0.5 text-[10px]">
//                                 <div className="flex items-center gap-1 text-[#0F2942]">
//                                   <Calendar
//                                     size={10}
//                                     className="text-[#0066B3]"
//                                   />
//                                   <span>
//                                     In: {rental.login_date?.slice(0, 10) || "—"}
//                                   </span>
//                                 </div>
//                                 <div className="flex items-center gap-1 text-[#52657A]">
//                                   <Calendar
//                                     size={10}
//                                     className="text-[#7A8FA6]"
//                                   />
//                                   <span>
//                                     Out:{" "}
//                                     {rental.login_out_date?.slice(0, 10) || "—"}
//                                   </span>
//                                 </div>
//                               </div>
//                             </td>

//                             {/* Deleted At */}
//                             <td className="px-3 py-3 align-middle">
//                               <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700">
//                                 <Clock size={11} className="shrink-0" />
//                                 {formatDateTime(
//                                   rental.deleted_at || rental.deletedAt,
//                                 )}
//                               </div>
//                             </td>

//                             {/* Restore Action */}
//                             <td className="px-4 py-3 text-right align-middle">
//                               <button
//                                 type="button"
//                                 onClick={() =>
//                                   handleRestore(
//                                     rental.rental_id,
//                                     rental.patient_name,
//                                   )
//                                 }
//                                 disabled={isRestoring || bulkRestoring}
//                                 className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#BFEAD8] bg-[#E7F7F0] px-3 text-[10.5px] font-bold text-[#009B63] transition hover:bg-[#D2F2E4] active:scale-95 disabled:opacity-50"
//                                 title="Restore this record back to active master"
//                               >
//                                 <RotateCcw
//                                   size={12}
//                                   className={isRestoring ? "animate-spin" : ""}
//                                 />
//                                 {isRestoring ? "Restoring…" : "Restore"}
//                               </button>
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>

//                 {/* PAGINATION BAR */}
//                 <div className="flex flex-col items-center justify-between gap-2.5 border-t border-[#EEF4FA] bg-[#F8FBFE] px-4 py-3 sm:flex-row">
//                   <p className="text-[10.5px] font-medium text-[#6B7E91]">
//                     Showing{" "}
//                     <span className="font-bold text-[#0F2942]">
//                       {indexOfFirstRecord + 1}
//                     </span>{" "}
//                     –{" "}
//                     <span className="font-bold text-[#0F2942]">
//                       {Math.min(indexOfLastRecord, deletedRentals.length)}
//                     </span>{" "}
//                     of{" "}
//                     <span className="font-bold text-[#0F2942]">
//                       {deletedRentals.length}
//                     </span>{" "}
//                     archived records
//                   </p>

//                   <div className="flex items-center gap-1">
//                     <button
//                       type="button"
//                       onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
//                       disabled={currentPage === 1}
//                       className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE8F2] bg-white text-[#1E354D] transition hover:border-[#0066B3] hover:bg-[#EAF3FB] disabled:opacity-35"
//                     >
//                       <ChevronLeft size={13} />
//                     </button>
//                     <span className="px-2.5 text-[10.5px] font-bold text-[#1E354D]">
//                       Page {currentPage} of {totalPages}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setCurrentPage((p) => Math.min(p + 1, totalPages))
//                       }
//                       disabled={currentPage === totalPages}
//                       className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE8F2] bg-white text-[#1E354D] transition hover:border-[#0066B3] hover:bg-[#EAF3FB] disabled:opacity-35"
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
//     </DashboardLayout>
//   );
// }
