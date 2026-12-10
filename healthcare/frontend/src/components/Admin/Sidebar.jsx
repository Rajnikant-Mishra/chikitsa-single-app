import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  PlusSquare,
  Box,
  Wrench,
  ShieldCheck,
  ChevronRight,
  HeartPulse,
  Activity,
  Trash2,
} from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    icon: PlusSquare,
    path: "/admin-dashboard",
    group: "WORKSPACE",
  },
  {
    label: "Rental Master",
    icon: LayoutGrid,
    path: "/rental-master",
    group: "WORKSPACE",
  },
  {
    label: "Master Info",
    icon: Box,
    path: "/inventory",
    group: "WORKSPACE",
  },
  {
    label: "Activity Logs",
    icon: Activity,
    path: "/activity-logs",
    group: "WORKSPACE",
  },
  {
    label: "Bin",
    icon: Trash2,
    path: "/bin",
    group: "WORKSPACE",
  },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const renderGroupSection = (groupName) => {
    return (
      <div key={groupName} className="space-y-2">
        <div className="flex items-center gap-2.5 px-3 mb-3">
          <span className="h-[1.5px] w-3.5 bg-gradient-to-r from-[#C4B5FD] to-transparent rounded-full" />
          <p className="text-[10px] font-black tracking-[0.22em] text-[#D8CFFF]/60 uppercase">
            {groupName}
          </p>
        </div>

        {NAV_ITEMS.filter((item) => item.group === groupName).map((item) => {
          const IconComponent = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`
                group relative w-full flex items-center justify-between px-3.5 py-3 rounded-[16px] text-left transition-all duration-200
                ${
                  isActive
                    ? "bg-white/[0.14] text-white shadow-[0_12px_28px_rgba(0,0,0,0.18)] ring-1 ring-white/20 backdrop-blur-md"
                    : "text-purple-100/70 hover:bg-white/[0.07] hover:text-white"
                }
              `}
            >
              {/* Vibrant active left accent bar */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-7 w-[4px] rounded-r-full bg-[#D8CFFF] shadow-[0_0_12px_#D8CFFF]" />
              )}

              <div className="flex items-center gap-3.5">
                <div
                  className={`
                    flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] transition-all duration-200
                    ${
                      isActive
                        ? "bg-[#673de6] text-white shadow-[0_4px_14px_rgba(103,61,230,0.4)] ring-1 ring-white/25"
                        : "bg-white/[0.06] text-purple-200/70 group-hover:bg-white/[0.12] group-hover:text-white"
                    }
                  `}
                >
                  <IconComponent size={18} strokeWidth={isActive ? 2.3 : 1.9} />
                </div>

                <span className="text-[13.5px] font-bold tracking-[-0.01em]">
                  {item.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <ChevronRight
                  size={14}
                  strokeWidth={2.4}
                  className={`transition-all duration-200 ${
                    isActive
                      ? "translate-x-0 text-[#D8CFFF] opacity-100"
                      : "-translate-x-1 text-purple-200/30 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-[292px] select-none flex-col justify-between overflow-hidden border-r border-[#4A1FB8]/80 bg-gradient-to-b from-[#3E1699] via-[#4A1FB8] to-[#2E1A5E] font-sans shadow-[14px_0_40px_rgba(46,26,94,0.3)]">
      {/* Background Decorative Lighting */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-24 h-[300px] w-[300px] rounded-full bg-[#673de6]/25 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-[300px] w-[300px] rounded-full bg-[#9B7BFF]/20 blur-3xl" />
        <div className="absolute right-0 top-28 h-[180px] w-[180px] rounded-full border border-white/[0.04]" />

        {/* Subtle grid mesh */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
      </div>

      {/* Top Branding & Nav */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-5">
        {/* Brand Card */}
        <div className="rounded-[22px] border border-white/[0.12] bg-white/[0.09] p-4 shadow-[0_12px_32px_rgba(0,0,0,0.14)] backdrop-blur-xl">
          <div className="flex items-center gap-3.5">
            <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-[#673de6] to-[#5B2BD4] text-white shadow-[0_8px_20px_rgba(103,61,230,0.4)] ring-1 ring-white/20">
              <HeartPulse size={25} strokeWidth={2.4} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[20px] font-black tracking-[0.08em] text-white leading-none">
                  ODCOM
                </span>
                <span className="rounded-md border border-[#C4B5FD]/30 bg-[#C4B5FD]/15 px-1.5 py-[2px] text-[8.5px] font-black uppercase tracking-wider text-[#D8CFFF]">
                  CORE
                </span>
              </div>
              <p className="mt-1 truncate text-[9px] font-extrabold uppercase tracking-[0.16em] text-purple-200/60">
                Healthcare System
              </p>
            </div>
          </div>

          {/* Real-time connection badge */}
          <div className="mt-3.5 flex items-center justify-between rounded-[12px] border border-white/[0.08] bg-black/20 px-3 py-2 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C4B5FD] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C4B5FD]" />
              </span>
              <span className="text-[9.5px] font-bold text-purple-100/90 tracking-wide">
                System Connected
              </span>
            </div>
            <ShieldCheck size={13} className="text-[#C4B5FD]/70" />
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="mt-7 space-y-6">{renderGroupSection("WORKSPACE")}</div>
      </div>

      {/* Bottom Support Widget */}
      <div className="relative z-10 p-4">
        <div className="group relative overflow-hidden rounded-[20px] border border-white/[0.12] bg-gradient-to-br from-white/[0.10] to-white/[0.04] p-4 backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-white/20">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#673de6]/40 text-[#D8CFFF] ring-1 ring-white/10">
              <Wrench size={17} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-black tracking-wide text-white">
                Equipment Support
              </p>
              <p className="mt-0.5 text-[9.5px] leading-relaxed text-purple-200/60">
                ODCom hardware, rental tracking & medical operations active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;









// import React from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   LayoutGrid,
//   PlusSquare,
//   Box,
//   Activity,
//   Trash2,
//   Headphones,
//   ArrowRight,
// } from "lucide-react";

// const NAV_ITEMS = [
//   {
//     label: "Dashboard",
//     icon: PlusSquare,
//     path: "/admin-dashboard",
//   },
  
//   {
//     label: "Master Info",
//     icon: Box,
//     path: "/inventory",
//   },
//   {
//     label: "Rental Master",
//     icon: LayoutGrid,
//     path: "/rental-master",
//   },
//   {
//     label: "Activity Logs",
//     icon: Activity,
//     path: "/activity-logs",
//   },
//   {
//     label: "Bin",
//     icon: Trash2,
//     path: "/bin",
//   },
// ];

// /**
//  * Somniate Tech Logo (Blue & Emerald Accent Theme)
//  */
// const SomniateTechLogo = () => (
//   <div className="flex items-center gap-3 select-none">
//     {/* Geometric 'ST' Monogram */}
//     <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2F7FC] border border-[#DCE8F2]">
//       <svg
//         width="24"
//         height="26"
//         viewBox="0 0 64 70"
//         fill="none"
//         xmlns="http://www.w3.org/2000/svg"
//       >
//         {/* Top Serif 'T' in Medical Navy Blue */}
//         <path
//           d="M27 7H55V15H53.2C52.6 10.5 50.5 9.2 46 9.2H43V39.5C43 43.2 44.2 44.2 47.5 44.5V46H34.5V44.5C37.8 44.2 39 43.2 39 39.5V9.2H36C31.5 9.2 29.4 10.5 28.8 15H27V7Z"
//           fill="#004A8F"
//         />
//         {/* Isometric 'S' Ribbon in Deep Medical Blue */}
//         <path
//           d="M32 18L10 31.5V39.5L26 49L16 55V62.5L34 51.5V43.5L18 34L32 25.5V18Z"
//           fill="#004A8F"
//         />
//         {/* Isometric 'S' Left Emerald Green Accent */}
//         <path d="M10 43.5L15 46.5V62.5L10 65.5V43.5Z" fill="#009B63" />
//       </svg>
//     </div>

//     {/* Brand Wordmark */}
//     <div className="flex flex-col">
//       <div className="flex items-center gap-1 text-[16px] font-extrabold leading-none tracking-[0.02em]">
//         <span className="text-[#004A8F]">SOMNIATE</span>
//         <span className="text-[#009B63]">TECH</span>
//       </div>
//       <span className="mt-1 text-[8px] font-bold tracking-[0.16em] text-[#6B7E91] uppercase">
//         Healthcare System
//       </span>
//     </div>
//   </div>
// );

// const Sidebar = () => {
//   const location = useLocation();
//   const navigate = useNavigate();

//   return (
//     <aside
//       className="fixed left-0 top-0 z-30 flex h-screen w-[264px] select-none flex-col justify-between border-r border-[#E6EEF6] bg-white px-4 py-5"
//       style={{ fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif" }}
//     >
//       {/* Top Section: Brand Logo + Navigation */}
//       <div className="flex-1 overflow-y-auto">
//         {/* Brand Header */}
//         <div className="px-2 pb-6 pt-1">
//           <SomniateTechLogo />
//         </div>

//         {/* Menu List */}
//         <nav className="space-y-1.5">
//           {NAV_ITEMS.map((item) => {
//             const IconComponent = item.icon;
//             const isActive = location.pathname === item.path;

//             return (
//               <button
//                 key={item.path}
//                 onClick={() => navigate(item.path)}
//                 className={`group flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-left text-[13.5px] transition-all duration-150 ${
//                   isActive
//                     ? "bg-[#EAF3FB] font-bold text-[#004A8F]"
//                     : "font-medium text-[#52657A] hover:bg-[#F5F9FD] hover:text-[#004A8F]"
//                 }`}
//               >
//                 <IconComponent
//                   size={18}
//                   strokeWidth={isActive ? 2.3 : 1.9}
//                   className={`shrink-0 transition-colors ${
//                     isActive
//                       ? "text-[#0066B3]"
//                       : "text-[#7A8FA6] group-hover:text-[#004A8F]"
//                   }`}
//                 />
//                 <span>{item.label}</span>
//               </button>
//             );
//           })}
//         </nav>
//       </div>

//       {/* Bottom Featured Card (Matches reference layout in Medical Blue & Emerald) */}
//       <div className="pt-4">
//         <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#004A8F] via-[#0066B3] to-[#009B63] p-4 text-center text-white shadow-[0_12px_28px_rgba(0,74,143,0.2)]">
//           {/* Subtle decorative circle */}
//           <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10" />

//           <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
//             <Headphones size={18} strokeWidth={2.2} />
//           </div>

//           <h4 className="text-[13.5px] font-extrabold tracking-tight">
//             Clinical Support
//           </h4>
//           <p className="mt-1 text-[10.5px] leading-relaxed text-white/85">
//             Equipment tracking, calibration &amp; 24/7 medical ops active.
//           </p>

//           <button
//             type="button"
//             onClick={() => navigate("/inventory")}
//             className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[11.5px] font-bold text-[#004A8F] shadow-sm transition-transform hover:-translate-y-0.5 active:translate-y-0"
//           >
//             <span>System Status</span>
//             <ArrowRight size={13} strokeWidth={2.5} />
//           </button>
//         </div>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;