import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  User,
  Mail,
  Shield,
  X,
  AlertTriangle,
  Clock,
  Package,
  CheckCircle2,
  BadgeCheck,
  KeyRound,
  MonitorCog,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

// —— Custom Book & Pen Icon matching your design ——
const BookPenIcon = ({ className = "w-6 h-6", ...props }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    {/* Left Page Outer spine & curve */}
    <path d="M3 6.5C3 5.4 4 4.5 5.5 4.5C8.5 4.5 11.5 5.8 14 7V22.5C11.5 21.2 8.5 20.2 5.5 20.2C4 20.2 3 20.8 3 22V6.5Z" />
    {/* Left Page Lines */}
    <path d="M6 9C8 9 10 9.6 11.5 10.2" />
    <path d="M6 12.5C8 12.5 10 13.1 11.5 13.7" />
    <path d="M6 16C8 16 10 16.6 11.5 17.2" />

    {/* Right Page Outer border (leaves space for pen) */}
    <path d="M14 7C16.5 5.8 19.5 4.5 22.5 4.5" />
    <path d="M14 22.5C16.5 21.2 19.5 20.2 22.5 20.2C23.8 20.2 24.8 20.6 25 21.5V14" />
    <path d="M15.5 10.2C17 9.8 18.5 9.4 19.5 9.2" />
    <path d="M15.5 13.7C17 13.3 18 13.1 19 12.9" />

    {/* Slanted Pen */}
    <path
      d="M20.5 4.2L24.8 8.5L17.5 15.8L14 16.8L15 13.3L22.3 6"
      fill="currentColor"
    />
    <path d="M14 16.8L17.5 15.8" stroke="white" strokeWidth="1" />
  </svg>
);

// —— helpers ——
const decodeToken = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
};

const daysBetween = (from, to = new Date()) => {
  if (!from) return 0;
  const start = new Date(from);
  const end = to instanceof Date ? to : new Date(to);
  return Math.max(
    0,
    Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)),
  );
};

const formatRelative = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d)) return "";
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff}d ago`;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
};

const Header = ({ title = "Dashboard Console" }) => {
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("notif_read_ids") || "[]");
    } catch {
      return [];
    }
  });

  const [userData, setUserData] = useState({
    name: "Admin",
    email: "admin@system.com",
    role: "admin",
  });

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (token) {
      const decoded = decodeToken(token);
      if (storedUser) {
        try {
          setUserData(JSON.parse(storedUser));
        } catch (err) {
          console.error(err);
        }
      } else if (decoded) {
        setUserData({
          name: decoded.name || "Admin User",
          email: decoded.email || "System User",
          role: decoded.role || "admin",
        });
      }
    }
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setShowProfilePanel(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const fetchNotifications = useCallback(async () => {
    setNotifLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/rentals`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      if (!res.ok) {
        setNotifications([]);
        return;
      }
      const json = await res.json();
      const rentals = Array.isArray(json) ? json : json?.data || [];

      const items = [];

      rentals.forEach((r) => {
        const id = r.rental_id;
        const patient = r.patient_name || "Patient";
        const device = r.device?.device_name || "Device";
        const status = (r.status || "Pending").toUpperCase();
        const days = daysBetween(r.login_date, r.login_out_date || undefined);

        if (
          !r.login_out_date &&
          days >= 30 &&
          ["PENDING", "DELIVERED", "RUNNING", "ACTIVE"].includes(status)
        ) {
          items.push({
            id: `due-${id}`,
            rentalId: id,
            type: "due",
            title: "Rental overdue",
            message: `${patient} · ${device} · ${days} days open`,
            time: r.login_date,
            severity: "high",
          });
        } else if (
          !r.login_out_date &&
          days >= 25 &&
          days < 30 &&
          ["PENDING", "DELIVERED", "RUNNING", "ACTIVE"].includes(status)
        ) {
          items.push({
            id: `warn-${id}`,
            rentalId: id,
            type: "warning",
            title: "Approaching due",
            message: `${patient} · ${device} · ${days} days`,
            time: r.login_date,
            severity: "medium",
          });
        }

        if (status === "PENDING") {
          items.push({
            id: `pending-${id}`,
            rentalId: id,
            type: "pending",
            title: "Pending deployment",
            message: `${patient} · ${device}`,
            time: r.record_date || r.login_date || r.created_at,
            severity: "low",
          });
        }
      });

      const severityOrder = { high: 0, medium: 1, low: 2 };
      items.sort((a, b) => {
        const s = severityOrder[a.severity] - severityOrder[b.severity];
        if (s !== 0) return s;
        return (b.rentalId || 0) - (a.rentalId || 0);
      });

      setNotifications(items.slice(0, 20));
    } catch (err) {
      console.error("Notifications fetch failed:", err);
      setNotifications([]);
    } finally {
      setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    if (notifOpen) fetchNotifications();
  }, [notifOpen, fetchNotifications]);

  useEffect(() => {
    localStorage.setItem("notif_read_ids", JSON.stringify(readIds));
  }, [readIds]);

  const unreadCount = notifications.filter(
    (n) => !readIds.includes(n.id),
  ).length;

  const markAllRead = () => {
    setReadIds((prev) => [
      ...new Set([...prev, ...notifications.map((n) => n.id)]),
    ]);
  };

  const markRead = (id) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleNotifClick = (n) => {
    markRead(n.id);
    setNotifOpen(false);
    if (n.rentalId) {
      navigate(`/rental-view/${n.rentalId}`);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const response = await fetch(`${API_BASE}/api/auth/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Logout failed");
      }
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    }
  };

  const getInitials = (name) => {
    if (!name) return "AD";
    return name
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const openProfile = () => {
    setProfileOpen(false);
    setShowProfilePanel(true);
  };

  const roleLabel =
    (userData.role || "admin").charAt(0).toUpperCase() +
    (userData.role || "admin").slice(1);

  const typeIcon = (type) => {
    switch (type) {
      case "due":
        return <AlertTriangle size={14} className="text-rose-600" />;
      case "warning":
        return <Clock size={14} className="text-amber-600" />;
      case "pending":
        return <Package size={14} className="text-[#673de6]" />;
      default:
        return <Bell size={14} className="text-[#8B7BB5]" />;
    }
  };

  const typeBg = (type) => {
    switch (type) {
      case "due":
        return "bg-rose-50 border-rose-100";
      case "warning":
        return "bg-amber-50 border-amber-100";
      case "pending":
        return "bg-[#F3EEFF] border-[#E9E2FF]";
      default:
        return "bg-[#FCFAFF] border-[#E4DCFF]";
    }
  };

  return (
    <>
      <header className="fixed top-0 right-0 left-[292px] z-20 flex h-20 select-none items-center justify-between border-b border-[#E4DCFF] bg-white/90 px-8 shadow-[0_10px_35px_rgba(103,61,230,0.06)] backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[17px] font-black tracking-tight text-[#2E1A5E] uppercase">
                {title}
              </h1>
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E9E2FF] bg-[#F3EEFF] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#673de6]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C4B5FD] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#673de6]" />
                </span>
                Operations Console
              </span>
            </div>
            <p className="mt-1 hidden md:block text-[10px] font-semibold tracking-[0.05em] text-[#8B7BB5]">
              Medical Equipment Operations & Support
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* ========== ACTIVITY LOGS (RED BOOK & PEN ICON) ========== */}
          <button
            type="button"
            onClick={() => navigate("/activity-logs")}
            className="group relative flex h-11 w-11 items-center justify-center rounded-xl text-[#E5252A] transition-all hover:bg-red-50 hover:scale-105 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            aria-label="Activity Logs"
            title="Activity Logs"
          >
            <BookPenIcon className="w-7 h-7 transition-transform group-hover:-rotate-3" />
          </button>

          {/* ========== NOTIFICATIONS (FILLED BELL) ========== */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              className="relative flex h-11 w-11 items-center justify-center rounded-xl text-[#1E1E24] transition-all hover:bg-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-[#673de6]/20"
              aria-label="Notifications"
            >
              <Bell size={24} className="fill-[#1E1E24] text-[#1E1E24]" />
              {unreadCount > 0 && (
                <span className="absolute 1 top-1 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#673de6] text-white text-[10px] font-black ring-2 ring-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-3 w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[20px] border border-[#E4DCFF] bg-white shadow-[0_24px_70px_rgba(103,61,230,0.16)] z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="px-4 py-3 border-b border-[#E4DCFF] flex items-center justify-between bg-[#FCFAFF]">
                  <div>
                    <p className="text-sm font-extrabold text-[#2E1A5E]">
                      Notifications
                    </p>
                    <p className="text-[11px] text-[#8B7BB5] font-medium">
                      {unreadCount > 0
                        ? `${unreadCount} unread`
                        : "All caught up"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-bold text-[#673de6] hover:underline flex items-center gap-1"
                      >
                        <CheckCircle2 size={12} />
                        Mark all read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => fetchNotifications()}
                      className="text-[11px] font-bold text-[#8B7BB5] hover:text-[#673de6]"
                      title="Refresh"
                    >
                      ↻
                    </button>
                  </div>
                </div>

                {/* List */}
                <div className="max-h-[380px] overflow-y-auto">
                  {notifLoading && notifications.length === 0 ? (
                    <div className="py-12 flex flex-col items-center gap-2 text-[#8B7BB5]">
                      <div className="w-6 h-6 border-2 border-t-transparent border-[#673de6] rounded-full animate-spin" />
                      <p className="text-xs font-medium">Loading…</p>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-2xl mb-2 opacity-40">🔔</p>
                      <p className="text-sm text-[#8B7BB5] font-medium">
                        No alerts right now
                      </p>
                      <p className="text-[11px] text-[#B8A9D9] mt-1">
                        Due & pending rentals will appear here
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#F3EEFF]">
                      {notifications.map((n) => {
                        const isRead = readIds.includes(n.id);
                        return (
                          <li key={n.id}>
                            <button
                              type="button"
                              onClick={() => handleNotifClick(n)}
                              className={`w-full text-left px-4 py-3.5 flex gap-3 transition hover:bg-[#F3EEFF]/60 ${
                                isRead ? "opacity-70" : "bg-white"
                              }`}
                            >
                              <span
                                className={`mt-0.5 w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${typeBg(
                                  n.type,
                                )}`}
                              >
                                {typeIcon(n.type)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <p
                                    className={`text-xs font-bold leading-snug ${
                                      isRead
                                        ? "text-[#5C4B7A]"
                                        : "text-[#2E1A5E]"
                                    }`}
                                  >
                                    {n.title}
                                  </p>
                                  {!isRead && (
                                    <span className="mt-1 w-2 h-2 rounded-full bg-[#673de6] shrink-0" />
                                  )}
                                </div>
                                <p className="text-[11px] text-[#8B7BB5] mt-0.5 truncate">
                                  {n.message}
                                </p>
                                <p className="text-[10px] text-[#B8A9D9] mt-1 font-medium">
                                  {formatRelative(n.time)}
                                </p>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {/* Footer */}
                <div className="px-4 py-2.5 border-t border-[#E4DCFF] bg-[#FCFAFF]">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate("/rental-master");
                    }}
                    className="w-full text-center text-xs font-bold text-[#673de6] hover:underline py-1"
                  >
                    Open Rental Master →
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="w-px h-8 bg-[#E4DCFF] mx-1.5" />

          {/* ========== PROFILE ========== */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotifOpen(false);
              }}
              className={`group flex items-center gap-3 rounded-[15px] border px-2 py-1.5 pr-2.5 text-left outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#673de6]/20 ${
                profileOpen
                  ? "border-[#C4B5FD] bg-[#F3EEFF] shadow-[0_8px_22px_rgba(103,61,230,0.12)]"
                  : "border-transparent hover:border-[#E4DCFF] hover:bg-[#FCFAFF]"
              }`}
              aria-expanded={profileOpen}
              aria-label="Open account menu"
            >
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#5B2BD4] to-[#673de6] text-xs font-black uppercase tracking-wider text-white shadow-[0_7px_18px_rgba(103,61,230,0.25)]">
                  {getInitials(userData.name)}
                </div>

                <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-[#673de6]">
                  <span className="h-1 w-1 rounded-full bg-white" />
                </span>
              </div>

              <div className="hidden min-w-0 xl:block">
                <div className="flex items-center gap-1.5">
                  <p className="max-w-[150px] truncate text-[11.5px] font-extrabold capitalize leading-tight text-[#2E1A5E]">
                    {userData.name}
                  </p>
                  <BadgeCheck
                    size={12}
                    className="shrink-0 text-[#673de6]"
                    strokeWidth={2.2}
                  />
                </div>

                <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                  {roleLabel} · Active Session
                </p>
              </div>

              <ChevronDown
                size={14}
                className={`hidden shrink-0 text-[#A78BFA] transition-transform duration-200 xl:block ${
                  profileOpen ? "rotate-180 text-[#673de6]" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 z-50 mt-3 w-[310px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[22px] border border-[#E4DCFF] bg-white shadow-[0_26px_75px_rgba(103,61,230,0.18)] animate-in fade-in zoom-in-95 duration-150">
                {/* Identity header */}
                <div className="relative overflow-hidden border-b border-[#E4DCFF] bg-gradient-to-br from-[#F3EEFF] via-white to-[#FCFAFF] px-4 pb-4 pt-4">
                  <div className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full bg-[#673de6]/[0.08] blur-2xl" />

                  <div className="relative flex items-start gap-3">
                    <div className="relative shrink-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#5B2BD4] to-[#673de6] text-sm font-black uppercase tracking-wider text-white shadow-[0_8px_20px_rgba(103,61,230,0.22)]">
                        {getInitials(userData.name)}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#673de6]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[13px] font-black capitalize text-[#2E1A5E]">
                          {userData.name}
                        </p>
                        <BadgeCheck
                          size={13}
                          className="shrink-0 text-[#673de6]"
                        />
                      </div>

                      <p className="mt-0.5 truncate text-[10px] font-medium text-[#8B7BB5]">
                        {userData.email}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#E4DCFF] bg-[#F3EEFF] px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.08em] text-[#673de6]">
                          <ShieldCheck size={9} />
                          {roleLabel}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-full border border-[#C4B5FD]/40 bg-white px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.07em] text-[#5B2BD4]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#673de6]" />
                          Online
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Session overview */}
                <div className="grid grid-cols-2 gap-2 border-b border-[#E4DCFF] px-3.5 py-3">
                  <div className="rounded-[12px] border border-[#E9E2FF] bg-[#FCFAFF] px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-[#673de6]">
                      <KeyRound size={11} />
                      <p className="text-[7.5px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Access
                      </p>
                    </div>
                    <p className="mt-1 text-[9.5px] font-extrabold capitalize text-[#2E1A5E]">
                      {roleLabel}
                    </p>
                  </div>

                  <div className="rounded-[12px] border border-[#E9E2FF] bg-[#FCFAFF] px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-[#673de6]">
                      <MonitorCog size={11} />
                      <p className="text-[7.5px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Session
                      </p>
                    </div>
                    <p className="mt-1 text-[9.5px] font-extrabold text-[#2E1A5E]">
                      Active
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-1.5 p-2.5">
                  <button
                    type="button"
                    onClick={openProfile}
                    className="group flex w-full items-center gap-3 rounded-[13px] px-3 py-2.5 text-[#5C4B7A] transition hover:bg-[#F3EEFF] hover:text-[#673de6]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E4DCFF] bg-[#FCFAFF] text-[#8B7BB5] transition group-hover:border-[#C4B5FD] group-hover:bg-white group-hover:text-[#673de6]">
                      <User size={14} />
                    </span>
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-[10.5px] font-extrabold">
                        View Profile
                      </p>
                      <p className="mt-0.5 text-[8.5px] font-medium text-[#8B7BB5]">
                        Account details & access
                      </p>
                    </div>
                    <ChevronDown
                      size={12}
                      className="-rotate-90 text-[#A78BFA]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="group flex w-full items-center gap-3 rounded-[13px] px-3 py-2.5 text-rose-600 transition hover:bg-rose-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-rose-100 bg-rose-50 text-rose-500 transition group-hover:bg-white">
                      <LogOut size={14} />
                    </span>
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-[10.5px] font-extrabold">
                        Disconnect Session
                      </p>
                      <p className="mt-0.5 text-[8.5px] font-medium text-rose-300">
                        Sign out from this terminal
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ========== PROFILE SLIDE-OVER ========== */}
      {showProfilePanel && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <button
            type="button"
            aria-label="Close profile panel"
            className="absolute inset-0 cursor-default bg-[#2E1A5E]/40 backdrop-blur-[3px]"
            onClick={() => setShowProfilePanel(false)}
          />

          <aside className="relative flex h-full w-full max-w-[470px] flex-col border-l border-[#E4DCFF] bg-[#F7F5FC] shadow-[0_0_70px_rgba(74,31,184,0.22)] animate-in slide-in-from-right duration-200">
            {/* PROFILE HERO */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#4A1FB8] via-[#5B2BD4] to-[#673de6] px-6 pb-16 pt-6 text-white">
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full border border-white/[0.07]" />
                <div className="absolute right-3 top-6 h-32 w-32 rounded-full border border-white/[0.05]" />
                <div className="absolute -bottom-20 left-16 h-40 w-40 rounded-full bg-[#9B7BFF]/20 blur-3xl" />
              </div>

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.08]">
                      <User size={13} />
                    </span>
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-purple-100/70">
                      Account Profile
                    </p>
                  </div>

                  <h2 className="mt-3 text-[20px] font-black tracking-[-0.025em]">
                    Operator Account
                  </h2>

                  <p className="mt-1 max-w-[310px] text-[10px] font-medium leading-5 text-purple-100/60">
                    Review your identity, account access and current secure session.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowProfilePanel(false)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-white/[0.08] bg-white/[0.07] text-white/70 transition hover:bg-white/[0.13] hover:text-white"
                  aria-label="Close"
                  title="Close"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* IDENTITY CARD */}
            <div className="relative z-10 -mt-10 px-5 sm:px-6">
              <div className="rounded-[20px] border border-[#E4DCFF] bg-white p-4 shadow-[0_14px_34px_rgba(103,61,230,0.12)]">
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-gradient-to-br from-[#4A1FB8] via-[#5B2BD4] to-[#673de6] text-[21px] font-black uppercase tracking-wider text-white shadow-[0_10px_25px_rgba(103,61,230,0.28)]">
                      {getInitials(userData.name)}
                    </div>

                    <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-[3px] border-white bg-[#673de6] text-white">
                      <CheckCircle2 size={11} strokeWidth={2.5} />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate text-[17px] font-black capitalize tracking-[-0.02em] text-[#2E1A5E]">
                        {userData.name}
                      </h3>
                      <BadgeCheck
                        size={15}
                        className="shrink-0 text-[#673de6]"
                      />
                    </div>

                    <p className="mt-1 truncate text-[10.5px] font-medium text-[#8B7BB5]">
                      {userData.email}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DCFF] bg-[#F3EEFF] px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-[0.08em] text-[#673de6]">
                        <ShieldCheck size={10} />
                        {roleLabel}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4B5FD]/40 bg-[#FCFAFF] px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-[0.08em] text-[#5B2BD4]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#673de6]" />
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PROFILE CONTENT */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Secure session strip */}
              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-[15px] border border-[#E4DCFF] bg-white px-3.5 py-3 shadow-[0_5px_16px_rgba(103,61,230,0.04)]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#F3EEFF] text-[#673de6]">
                      <KeyRound size={14} />
                    </span>
                    <div>
                      <p className="text-[7.5px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Access Level
                      </p>
                      <p className="mt-0.5 text-[10px] font-extrabold capitalize text-[#2E1A5E]">
                        {roleLabel}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[15px] border border-[#E4DCFF] bg-white px-3.5 py-3 shadow-[0_5px_16px_rgba(103,61,230,0.04)]">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#F3EEFF] text-[#673de6]">
                      <MonitorCog size={14} />
                    </span>
                    <div>
                      <p className="text-[7.5px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Session
                      </p>
                      <p className="mt-0.5 text-[10px] font-extrabold text-[#2E1A5E]">
                        Secure · Active
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#5C4B7A]">
                    Profile Details
                  </p>
                  <p className="mt-0.5 text-[8.5px] font-medium text-[#8B7BB5]">
                    Identity and authorization information
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DCFF] bg-white px-2.5 py-1 text-[8px] font-bold text-[#5C4B7A]">
                  <Sparkles size={9} className="text-[#673de6]" />
                  Verified Session
                </span>
              </div>

              <div className="space-y-3">
                {/* Full name */}
                <div className="group rounded-[16px] border border-[#E4DCFF] bg-white p-4 shadow-[0_5px_16px_rgba(103,61,230,0.03)] transition hover:border-[#C4B5FD]">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-[#E9E2FF] bg-[#F3EEFF] text-[#673de6]">
                      <User size={15} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[8px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Full Name
                      </p>
                      <p className="mt-1 truncate text-[12px] font-extrabold capitalize text-[#2E1A5E]">
                        {userData.name || "—"}
                      </p>
                    </div>

                    <CheckCircle2
                      size={13}
                      className="mt-1 shrink-0 text-[#673de6]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="group rounded-[16px] border border-[#E4DCFF] bg-white p-4 shadow-[0_5px_16px_rgba(103,61,230,0.03)] transition hover:border-[#C4B5FD]">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-[#E9E2FF] bg-[#F3EEFF] text-[#673de6]">
                      <Mail size={15} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[8px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Email Address
                      </p>
                      <p className="mt-1 truncate text-[12px] font-extrabold text-[#2E1A5E]">
                        {userData.email || "—"}
                      </p>
                    </div>

                    <CheckCircle2
                      size={13}
                      className="mt-1 shrink-0 text-[#673de6]"
                    />
                  </div>
                </div>

                {/* Role */}
                <div className="group rounded-[16px] border border-[#E4DCFF] bg-white p-4 shadow-[0_5px_16px_rgba(103,61,230,0.03)] transition hover:border-[#C4B5FD]">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-[#E9E2FF] bg-[#F3EEFF] text-[#673de6]">
                      <Shield size={15} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[8px] font-extrabold uppercase tracking-[0.09em] text-[#8B7BB5]">
                        Access Role
                      </p>
                      <p className="mt-1 text-[12px] font-extrabold capitalize text-[#2E1A5E]">
                        {roleLabel} Terminal
                      </p>
                    </div>

                    <BadgeCheck
                      size={13}
                      className="mt-1 shrink-0 text-[#673de6]"
                    />
                  </div>
                </div>
              </div>

              {/* Security message */}
              <div className="mt-4 rounded-[16px] border border-[#E4DCFF] bg-gradient-to-r from-[#F3EEFF] to-[#FCFAFF] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white text-[#673de6] shadow-sm ring-1 ring-[#E4DCFF]">
                    <ShieldCheck size={15} />
                  </span>

                  <div>
                    <p className="text-[10px] font-extrabold text-[#2E1A5E]">
                      Secure Session
                    </p>
                    <p className="mt-1 text-[9px] font-medium leading-5 text-[#8B7BB5]">
                      This terminal is currently authenticated. Use Disconnect Session
                      when leaving the workstation or handing it to another operator.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM ACTIONS */}
            <div className="border-t border-[#E4DCFF] bg-white px-5 py-4 sm:px-6">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowProfilePanel(false)}
                  className="flex h-11 flex-1 items-center justify-center rounded-xl border border-[#E4DCFF] bg-white px-4 text-[10.5px] font-extrabold text-[#5C4B7A] transition hover:bg-[#F7F5FC]"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-11 flex-[1.15] items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-[10.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(225,29,72,0.20)] transition hover:-translate-y-[1px] hover:bg-rose-700 active:translate-y-0"
                >
                  <LogOut size={14} />
                  Disconnect Session
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Header;









// import React, { useState, useRef, useEffect, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   Search,
//   Bell,
//   ChevronDown,
//   LogOut,
//   User,
//   Mail,
//   Shield,
//   X,
//   AlertTriangle,
//   Clock,
//   Package,
//   CheckCircle2,
//   BadgeCheck,
//   KeyRound,
//   MonitorCog,
//   ShieldCheck,
//   Sparkles,
// } from "lucide-react";

// const API_BASE = import.meta.env.VITE_API_BASE_URL;

// // —— Custom Book & Pen Icon for Activity Logs ——
// const BookPenIcon = ({ className = "w-5 h-5", ...props }) => (
//   <svg
//     viewBox="0 0 28 28"
//     fill="none"
//     stroke="currentColor"
//     strokeWidth="2.2"
//     strokeLinecap="round"
//     strokeLinejoin="round"
//     className={className}
//     {...props}
//   >
//     <path d="M3 6.5C3 5.4 4 4.5 5.5 4.5C8.5 4.5 11.5 5.8 14 7V22.5C11.5 21.2 8.5 20.2 5.5 20.2C4 20.2 3 20.8 3 22V6.5Z" />
//     <path d="M6 9C8 9 10 9.6 11.5 10.2" />
//     <path d="M6 12.5C8 12.5 10 13.1 11.5 13.7" />
//     <path d="M6 16C8 16 10 16.6 11.5 17.2" />
//     <path d="M14 7C16.5 5.8 19.5 4.5 22.5 4.5" />
//     <path d="M14 22.5C16.5 21.2 19.5 20.2 22.5 20.2C23.8 20.2 24.8 20.6 25 21.5V14" />
//     <path d="M15.5 10.2C17 9.8 18.5 9.4 19.5 9.2" />
//     <path d="M15.5 13.7C17 13.3 18 13.1 19 12.9" />
//     <path
//       d="M20.5 4.2L24.8 8.5L17.5 15.8L14 16.8L15 13.3L22.3 6"
//       fill="currentColor"
//     />
//     <path d="M14 16.8L17.5 15.8" stroke="white" strokeWidth="1" />
//   </svg>
// );

// // —— Helpers ——
// const decodeToken = (token) => {
//   try {
//     const base64Url = token.split(".")[1];
//     const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
//     const jsonPayload = decodeURIComponent(
//       window
//         .atob(base64)
//         .split("")
//         .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
//         .join(""),
//     );
//     return JSON.parse(jsonPayload);
//   } catch (error) {
//     console.error("Failed to decode token:", error);
//     return null;
//   }
// };

// const daysBetween = (from, to = new Date()) => {
//   if (!from) return 0;
//   const start = new Date(from);
//   const end = to instanceof Date ? to : new Date(to);
//   return Math.max(
//     0,
//     Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)),
//   );
// };

// const formatRelative = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   if (isNaN(d)) return "";
//   const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
//   if (diff === 0) return "Today";
//   if (diff === 1) return "Yesterday";
//   if (diff < 7) return `${diff}d ago`;
//   return d.toLocaleDateString("en-GB", {
//     day: "2-digit",
//     month: "short",
//   });
// };

// const Header = ({ onSearch }) => {
//   const navigate = useNavigate();

//   const [searchQuery, setSearchQuery] = useState("");
//   const [profileOpen, setProfileOpen] = useState(false);
//   const [showProfilePanel, setShowProfilePanel] = useState(false);
//   const [notifOpen, setNotifOpen] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [notifLoading, setNotifLoading] = useState(false);
//   const [readIds, setReadIds] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("notif_read_ids") || "[]");
//     } catch {
//       return [];
//     }
//   });

//   const [userData, setUserData] = useState({
//     name: "Admin",
//     email: "admin@somniatetech.com",
//     role: "admin",
//   });

//   const dropdownRef = useRef(null);
//   const notifRef = useRef(null);

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const storedUser = localStorage.getItem("user");

//     if (token) {
//       const decoded = decodeToken(token);
//       if (storedUser) {
//         try {
//           setUserData(JSON.parse(storedUser));
//         } catch (err) {
//           console.error(err);
//         }
//       } else if (decoded) {
//         setUserData({
//           name: decoded.name || "Admin User",
//           email: decoded.email || "System User",
//           role: decoded.role || "admin",
//         });
//       }
//     }
//   }, []);

//   useEffect(() => {
//     const handleOutsideClick = (event) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target)
//       ) {
//         setProfileOpen(false);
//       }
//       if (notifRef.current && !notifRef.current.contains(event.target)) {
//         setNotifOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleOutsideClick);
//     return () => document.removeEventListener("mousedown", handleOutsideClick);
//   }, []);

//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.key === "Escape") {
//         setShowProfilePanel(false);
//         setNotifOpen(false);
//         setProfileOpen(false);
//       }
//     };
//     document.addEventListener("keydown", onKey);
//     return () => document.removeEventListener("keydown", onKey);
//   }, []);

//   const fetchNotifications = useCallback(async () => {
//     setNotifLoading(true);
//     try {
//       const token = localStorage.getItem("token");
//       const res = await fetch(`${API_BASE}/api/rentals`, {
//         headers: {
//           ...(token && { Authorization: `Bearer ${token}` }),
//         },
//       });
//       if (!res.ok) {
//         setNotifications([]);
//         return;
//       }
//       const json = await res.json();
//       const rentals = Array.isArray(json) ? json : json?.data || [];

//       const items = [];

//       rentals.forEach((r) => {
//         const id = r.rental_id;
//         const patient = r.patient_name || "Patient";
//         const device = r.device?.device_name || "Device";
//         const status = (r.status || "Pending").toUpperCase();
//         const days = daysBetween(r.login_date, r.login_out_date || undefined);

//         if (
//           !r.login_out_date &&
//           days >= 30 &&
//           ["PENDING", "DELIVERED", "RUNNING", "ACTIVE"].includes(status)
//         ) {
//           items.push({
//             id: `due-${id}`,
//             rentalId: id,
//             type: "due",
//             title: "Rental overdue",
//             message: `${patient} · ${device} · ${days} days open`,
//             time: r.login_date,
//             severity: "high",
//           });
//         } else if (
//           !r.login_out_date &&
//           days >= 25 &&
//           days < 30 &&
//           ["PENDING", "DELIVERED", "RUNNING", "ACTIVE"].includes(status)
//         ) {
//           items.push({
//             id: `warn-${id}`,
//             rentalId: id,
//             type: "warning",
//             title: "Approaching due",
//             message: `${patient} · ${device} · ${days} days`,
//             time: r.login_date,
//             severity: "medium",
//           });
//         }

//         if (status === "PENDING") {
//           items.push({
//             id: `pending-${id}`,
//             rentalId: id,
//             type: "pending",
//             title: "Pending deployment",
//             message: `${patient} · ${device}`,
//             time: r.record_date || r.login_date || r.created_at,
//             severity: "low",
//           });
//         }
//       });

//       const severityOrder = { high: 0, medium: 1, low: 2 };
//       items.sort((a, b) => {
//         const s = severityOrder[a.severity] - severityOrder[b.severity];
//         if (s !== 0) return s;
//         return (b.rentalId || 0) - (a.rentalId || 0);
//       });

//       setNotifications(items.slice(0, 20));
//     } catch (err) {
//       console.error("Notifications fetch failed:", err);
//       setNotifications([]);
//     } finally {
//       setNotifLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchNotifications();
//     const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
//     return () => clearInterval(interval);
//   }, [fetchNotifications]);

//   useEffect(() => {
//     if (notifOpen) fetchNotifications();
//   }, [notifOpen, fetchNotifications]);

//   useEffect(() => {
//     localStorage.setItem("notif_read_ids", JSON.stringify(readIds));
//   }, [readIds]);

//   const unreadCount = notifications.filter(
//     (n) => !readIds.includes(n.id),
//   ).length;

//   const markAllRead = () => {
//     setReadIds((prev) => [
//       ...new Set([...prev, ...notifications.map((n) => n.id)]),
//     ]);
//   };

//   const markRead = (id) => {
//     setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
//   };

//   const handleNotifClick = (n) => {
//     markRead(n.id);
//     setNotifOpen(false);
//     if (n.rentalId) {
//       navigate(`/rental-view/${n.rentalId}`);
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       if (token) {
//         const response = await fetch(`${API_BASE}/api/auth/logout`, {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//         });
//         const data = await response.json();
//         if (!response.ok) throw new Error(data.message || "Logout failed");
//       }
//     } catch (error) {
//       console.error("Logout Error:", error);
//     } finally {
//       localStorage.removeItem("token");
//       localStorage.removeItem("user");
//       navigate("/login", { replace: true });
//     }
//   };

//   const handleSearchChange = (e) => {
//     const val = e.target.value;
//     setSearchQuery(val);
//     if (onSearch) onSearch(val);
//   };

//   const handleSearchSubmit = (e) => {
//     e.preventDefault();
//     if (!onSearch && searchQuery.trim()) {
//       navigate(`/rental-master?search=${encodeURIComponent(searchQuery.trim())}`);
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return "AD";
//     return name
//       .trim()
//       .split(" ")
//       .slice(0, 2)
//       .map((n) => n[0])
//       .join("")
//       .toUpperCase();
//   };

//   const openProfile = () => {
//     setProfileOpen(false);
//     setShowProfilePanel(true);
//   };

//   const roleLabel =
//     (userData.role || "admin").charAt(0).toUpperCase() +
//     (userData.role || "admin").slice(1);

//   const typeIcon = (type) => {
//     switch (type) {
//       case "due":
//         return <AlertTriangle size={14} className="text-rose-600" />;
//       case "warning":
//         return <Clock size={14} className="text-amber-600" />;
//       case "pending":
//         return <Package size={14} className="text-[#0066B3]" />;
//       default:
//         return <Bell size={14} className="text-[#52657A]" />;
//     }
//   };

//   const typeBg = (type) => {
//     switch (type) {
//       case "due":
//         return "bg-rose-50 border-rose-100";
//       case "warning":
//         return "bg-amber-50 border-amber-100";
//       case "pending":
//         return "bg-[#EAF3FB] border-[#CDE3F5]";
//       default:
//         return "bg-[#F2F7FC] border-[#DCE8F2]";
//     }
//   };

//   return (
//     <>
//       <header
//         className="fixed top-0 right-0 left-[264px] z-20 flex h-[72px] select-none items-center justify-between border-b border-[#E6EEF6] bg-white/95 px-7 backdrop-blur-md"
//         style={{ fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif" }}
//       >
//         {/* Left: Clean Search Bar (Matches reference top bar) */}
//         <form onSubmit={handleSearchSubmit} className="w-full max-w-[360px]">
//           <div className="relative">
//             <Search
//               size={15}
//               className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8FA6]"
//             />
//             <input
//               type="text"
//               value={searchQuery}
//               onChange={handleSearchChange}
//               placeholder="Search patients, devices, or rentals..."
//               className="h-10 w-full rounded-xl border border-[#E2ECF5] bg-[#F5F9FD] pl-9 pr-4 text-[12.5px] font-medium text-[#0F2942] outline-none transition-all placeholder:text-[#8399B0] focus:border-[#0066B3] focus:bg-white focus:ring-3 focus:ring-[#0066B3]/10"
//             />
//           </div>
//         </form>

//         {/* Right: Activity Logs + Notification Bell + User Profile */}
//         <div className="flex items-center gap-2.5">
//           {/* Activity Logs Shortcut */}
//           <button
//             type="button"
//             onClick={() => navigate("/activity-logs")}
//             className="flex h-10 w-10 items-center justify-center rounded-xl text-[#009B63] transition-colors hover:bg-[#E7F7F0]"
//             title="Activity Logs"
//             aria-label="Activity Logs"
//           >
//             <BookPenIcon className="h-5 w-5" />
//           </button>

//           {/* Notification Bell */}
//           <div className="relative" ref={notifRef}>
//             <button
//               type="button"
//               onClick={() => {
//                 setNotifOpen((v) => !v);
//                 setProfileOpen(false);
//               }}
//               className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#4A5E73] transition-colors hover:bg-[#F2F7FC] hover:text-[#004A8F]"
//               aria-label="Notifications"
//             >
//               <Bell size={20} strokeWidth={2} />
//               {unreadCount > 0 && (
//                 <span className="absolute right-2 top-2 flex h-2 w-2">
//                   <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#009B63] opacity-75" />
//                   <span className="relative inline-flex h-2 w-2 rounded-full bg-[#009B63]" />
//                 </span>
//               )}
//             </button>

//             {notifOpen && (
//               <div className="absolute right-0 mt-2.5 w-[370px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#DCE8F2] bg-white shadow-[0_20px_60px_rgba(0,74,143,0.14)] z-50">
//                 <div className="flex items-center justify-between border-b border-[#E6EEF6] bg-[#F5F9FD] px-4 py-3">
//                   <div>
//                     <p className="text-[13px] font-extrabold text-[#004A8F]">
//                       Notifications
//                     </p>
//                     <p className="text-[11px] font-medium text-[#52657A]">
//                       {unreadCount > 0
//                         ? `${unreadCount} unread alerts`
//                         : "All caught up"}
//                     </p>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     {unreadCount > 0 && (
//                       <button
//                         type="button"
//                         onClick={markAllRead}
//                         className="flex items-center gap-1 text-[11px] font-bold text-[#009B63] hover:underline"
//                       >
//                         <CheckCircle2 size={12} />
//                         Mark all read
//                       </button>
//                     )}
//                     <button
//                       type="button"
//                       onClick={() => fetchNotifications()}
//                       className="text-[12px] font-bold text-[#52657A] hover:text-[#004A8F]"
//                       title="Refresh"
//                     >
//                       ↻
//                     </button>
//                   </div>
//                 </div>

//                 <div className="max-h-[360px] overflow-y-auto">
//                   {notifLoading && notifications.length === 0 ? (
//                     <div className="flex flex-col items-center gap-2 py-10 text-[#52657A]">
//                       <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0066B3] border-t-transparent" />
//                       <p className="text-xs font-medium">Loading…</p>
//                     </div>
//                   ) : notifications.length === 0 ? (
//                     <div className="py-10 text-center">
//                       <p className="text-sm font-medium text-[#52657A]">
//                         No alerts right now
//                       </p>
//                       <p className="mt-1 text-[11px] text-[#8399B0]">
//                         Due &amp; pending rentals will appear here
//                       </p>
//                     </div>
//                   ) : (
//                     <ul className="divide-y divide-[#F0F5FA]">
//                       {notifications.map((n) => {
//                         const isRead = readIds.includes(n.id);
//                         return (
//                           <li key={n.id}>
//                             <button
//                               type="button"
//                               onClick={() => handleNotifClick(n)}
//                               className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-[#F5F9FD] ${
//                                 isRead ? "opacity-70" : "bg-white"
//                               }`}
//                             >
//                               <span
//                                 className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${typeBg(
//                                   n.type,
//                                 )}`}
//                               >
//                                 {typeIcon(n.type)}
//                               </span>
//                               <div className="min-w-0 flex-1">
//                                 <div className="flex items-start justify-between gap-2">
//                                   <p className="text-xs font-bold text-[#0F2942]">
//                                     {n.title}
//                                   </p>
//                                   {!isRead && (
//                                     <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#009B63]" />
//                                   )}
//                                 </div>
//                                 <p className="mt-0.5 truncate text-[11px] text-[#52657A]">
//                                   {n.message}
//                                 </p>
//                                 <p className="mt-1 text-[10px] font-medium text-[#8399B0]">
//                                   {formatRelative(n.time)}
//                                 </p>
//                               </div>
//                             </button>
//                           </li>
//                         );
//                       })}
//                     </ul>
//                   )}
//                 </div>

//                 <div className="border-t border-[#E6EEF6] bg-[#F5F9FD] px-4 py-2.5">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setNotifOpen(false);
//                       navigate("/rental-master");
//                     }}
//                     className="w-full py-0.5 text-center text-xs font-bold text-[#004A8F] hover:text-[#009B63] hover:underline"
//                   >
//                     Open Rental Master →
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>

//           <div className="mx-1 h-6 w-px bg-[#E6EEF6]" />

//           {/* User Profile Pill (Matches reference top-right avatar + name + role + chevron) */}
//           <div className="relative" ref={dropdownRef}>
//             <button
//               type="button"
//               onClick={() => {
//                 setProfileOpen(!profileOpen);
//                 setNotifOpen(false);
//               }}
//               className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-[#F5F9FD]"
//             >
//               <div className="relative">
//                 <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#004A8F] to-[#009B63] text-xs font-extrabold uppercase text-white shadow-sm">
//                   {getInitials(userData.name)}
//                 </div>
//                 <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#009B63]" />
//               </div>

//               <div className="hidden sm:block">
//                 <p className="max-w-[130px] truncate text-[12.5px] font-bold capitalize leading-tight text-[#0F2942]">
//                   {userData.name}
//                 </p>
//                 <p className="mt-0.5 text-[10.5px] font-medium capitalize text-[#6B7E91]">
//                   {roleLabel}
//                 </p>
//               </div>

//               <ChevronDown
//                 size={14}
//                 className={`text-[#7A8FA6] transition-transform duration-200 ${
//                   profileOpen ? "rotate-180 text-[#004A8F]" : ""
//                 }`}
//               />
//             </button>

//             {profileOpen && (
//               <div className="absolute right-0 z-50 mt-2.5 w-[280px] overflow-hidden rounded-2xl border border-[#DCE8F2] bg-white shadow-[0_20px_60px_rgba(0,74,143,0.15)]">
//                 {/* Identity Summary */}
//                 <div className="border-b border-[#E6EEF6] bg-[#F5F9FD] px-4 py-3.5">
//                   <div className="flex items-center gap-3">
//                     <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#004A8F] to-[#009B63] text-xs font-extrabold uppercase text-white">
//                       {getInitials(userData.name)}
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <p className="truncate text-[13px] font-extrabold capitalize text-[#0F2942]">
//                         {userData.name}
//                       </p>
//                       <p className="truncate text-[11px] font-medium text-[#52657A]">
//                         {userData.email}
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Menu Actions */}
//                 <div className="p-2 space-y-1">
//                   <button
//                     type="button"
//                     onClick={openProfile}
//                     className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[12.5px] font-semibold text-[#1E354D] transition hover:bg-[#EAF3FB] hover:text-[#004A8F]"
//                   >
//                     <User size={15} className="text-[#0066B3]" />
//                     <span>View Profile</span>
//                   </button>

//                   <button
//                     type="button"
//                     onClick={handleLogout}
//                     className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[12.5px] font-semibold text-rose-600 transition hover:bg-rose-50"
//                   >
//                     <LogOut size={15} />
//                     <span>Sign Out</span>
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </header>

//       {/* ========== PROFILE SLIDE-OVER PANEL ========== */}
//       {showProfilePanel && (
//         <div className="fixed inset-0 z-[60] flex justify-end">
//           <button
//             type="button"
//             aria-label="Close profile panel"
//             className="absolute inset-0 cursor-default bg-[#002B54]/40 backdrop-blur-[2px]"
//             onClick={() => setShowProfilePanel(false)}
//           />

//           <aside className="relative flex h-full w-full max-w-[440px] flex-col border-l border-[#DCE8F2] bg-[#F5F9FD] shadow-2xl">
//             {/* Hero */}
//             <div className="bg-gradient-to-r from-[#004A8F] via-[#0066B3] to-[#009B63] px-6 pb-14 pt-6 text-white">
//               <div className="flex items-start justify-between">
//                 <div>
//                   <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
//                     Account Profile
//                   </p>
//                   <h2 className="mt-1.5 text-[20px] font-extrabold">
//                     Operator Account
//                   </h2>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => setShowProfilePanel(false)}
//                   className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
//                 >
//                   <X size={16} />
//                 </button>
//               </div>
//             </div>

//             {/* Identity Card */}
//             <div className="-mt-9 px-6">
//               <div className="flex items-center gap-4 rounded-2xl border border-[#DCE8F2] bg-white p-4 shadow-sm">
//                 <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#004A8F] to-[#009B63] text-lg font-black uppercase text-white">
//                   {getInitials(userData.name)}
//                 </div>
//                 <div className="min-w-0 flex-1">
//                   <div className="flex items-center gap-1.5">
//                     <h3 className="truncate text-[16px] font-extrabold capitalize text-[#0F2942]">
//                       {userData.name}
//                     </h3>
//                     <BadgeCheck size={15} className="shrink-0 text-[#009B63]" />
//                   </div>
//                   <p className="truncate text-xs text-[#52657A]">
//                     {userData.email}
//                   </p>
//                   <div className="mt-2 flex items-center gap-2">
//                     <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF3FB] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#004A8F]">
//                       <ShieldCheck size={11} />
//                       {roleLabel}
//                     </span>
//                     <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F7F0] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#009B63]">
//                       Active
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Details */}
//             <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
//               <div className="grid grid-cols-2 gap-3">
//                 <div className="rounded-xl border border-[#DCE8F2] bg-white p-3">
//                   <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#6B7E91]">
//                     <KeyRound size={12} className="text-[#004A8F]" />
//                     Access Level
//                   </div>
//                   <p className="mt-1 text-xs font-extrabold capitalize text-[#0F2942]">
//                     {roleLabel}
//                   </p>
//                 </div>
//                 <div className="rounded-xl border border-[#DCE8F2] bg-white p-3">
//                   <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#6B7E91]">
//                     <MonitorCog size={12} className="text-[#009B63]" />
//                     Session
//                   </div>
//                   <p className="mt-1 text-xs font-extrabold text-[#0F2942]">
//                     Secure · Active
//                   </p>
//                 </div>
//               </div>

//               <div className="rounded-xl border border-[#DCE8F2] bg-white p-4 space-y-3">
//                 <div className="flex items-center gap-3">
//                   <User size={16} className="text-[#004A8F]" />
//                   <div>
//                     <p className="text-[10px] font-bold uppercase text-[#6B7E91]">
//                       Full Name
//                     </p>
//                     <p className="text-xs font-bold capitalize text-[#0F2942]">
//                       {userData.name || "—"}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="border-t border-[#F0F5FA] pt-3 flex items-center gap-3">
//                   <Mail size={16} className="text-[#004A8F]" />
//                   <div>
//                     <p className="text-[10px] font-bold uppercase text-[#6B7E91]">
//                       Email Address
//                     </p>
//                     <p className="text-xs font-bold text-[#0F2942]">
//                       {userData.email || "—"}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="border-t border-[#F0F5FA] pt-3 flex items-center gap-3">
//                   <Shield size={16} className="text-[#009B63]" />
//                   <div>
//                     <p className="text-[10px] font-bold uppercase text-[#6B7E91]">
//                       Role
//                     </p>
//                     <p className="text-xs font-bold capitalize text-[#0F2942]">
//                       {roleLabel} Terminal
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Footer */}
//             <div className="flex gap-2.5 border-t border-[#DCE8F2] bg-white px-6 py-4">
//               <button
//                 type="button"
//                 onClick={() => setShowProfilePanel(false)}
//                 className="flex-1 rounded-xl border border-[#DCE8F2] py-2.5 text-xs font-bold text-[#1E354D] hover:bg-[#F5F9FD]"
//               >
//                 Close
//               </button>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
//               >
//                 <LogOut size={14} />
//                 Sign Out
//               </button>
//             </div>
//           </aside>
//         </div>
//       )}
//     </>
//   );
// };

// export default Header;