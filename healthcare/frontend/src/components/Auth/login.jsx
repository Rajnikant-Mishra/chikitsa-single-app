import React, { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  HeartPulse,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
  Activity,
  Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:9000/api";

const LoginView = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const text = await response.text();
      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
      }

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/admin-dashboard", { replace: true });
    } catch (err) {
      console.error("Login Error:", err);
      setError(err.message || "Unable to login. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F7F5FC] font-sans">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#673de6]/[0.08] blur-3xl" />
        <div className="absolute -bottom-44 -right-32 h-[540px] w-[540px] rounded-full bg-[#4A1FB8]/[0.08] blur-3xl" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(#673de6 1px, transparent 1px), linear-gradient(90deg, #673de6 1px, transparent 1px)",
            backgroundSize: "46px 46px",
          }}
        />

        <div className="absolute left-[7%] top-[16%] hidden text-[#673de6]/10 lg:block">
          <Plus size={52} strokeWidth={1.4} />
        </div>

        <div className="absolute bottom-[12%] right-[6%] hidden text-[#673de6]/10 lg:block">
          <Plus size={66} strokeWidth={1.2} />
        </div>
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="grid w-full max-w-[1160px] overflow-hidden rounded-[32px] border border-white/80 bg-white shadow-[0_32px_90px_rgba(103,61,230,0.12)] lg:min-h-[690px] lg:grid-cols-[1.05fr_0.95fr]">
          
          {/* LEFT PANEL */}
          <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#4A1FB8] via-[#5B2BD4] to-[#673de6] p-12 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="absolute -right-24 -top-24 h-[330px] w-[330px] rounded-full border border-white/[0.08]" />
            <div className="absolute -right-4 top-2 h-[235px] w-[235px] rounded-full border border-white/[0.07]" />
            <div className="absolute right-[50px] top-[65px] h-[130px] w-[130px] rounded-full border border-white/[0.06]" />
            <div className="absolute -bottom-32 -left-20 h-[420px] w-[420px] rounded-full bg-[#9B7BFF]/20 blur-3xl" />

            <svg
              className="absolute bottom-[105px] left-0 w-full opacity-[0.065]"
              viewBox="0 0 700 150"
              fill="none"
            >
              <path
                d="M0 75H145L168 75L190 31L225 117L260 58L282 75H350L371 75L394 28L432 120L468 58L490 75H700"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="relative z-10 flex items-center gap-3.5">
              <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[17px] border border-white/15 bg-white/[0.13] shadow-[0_12px_30px_rgba(0,0,0,0.12)] backdrop-blur-md">
                <HeartPulse size={27} strokeWidth={2.2} />
              </div>
              <div>
                <h2 className="text-[22px] font-extrabold tracking-[0.08em]">
                  ODCOM
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold tracking-[0.18em] text-purple-100/70">
                  HEALTHCARE MANAGEMENT
                </p>
              </div>
            </div>

            <div className="relative z-10 max-w-[455px]">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.09] px-3.5 py-2 text-[11px] font-semibold text-purple-50 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C4B5FD] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C4B5FD]" />
                </span>
                Secure Medical Management System
              </div>

              <h1 className="text-[43px] font-bold leading-[1.13] tracking-[-0.04em]">
                Better healthcare
                <br />
                starts with
                <br />
                <span className="text-[#D8CFFF]">better management.</span>
              </h1>

              <p className="mt-6 max-w-[420px] text-[14px] leading-7 text-purple-50/70">
                Manage healthcare operations, medical staff, patient services,
                facilities and administrative workflows securely from one
                connected platform.
              </p>

              <div className="mt-10 grid grid-cols-2 gap-3.5">
                <div className="rounded-[18px] border border-white/[0.1] bg-white/[0.075] p-4.5 backdrop-blur-md">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[13px] bg-white/[0.11] text-[#D8CFFF]">
                    <ShieldCheck size={20} />
                  </div>
                  <p className="text-[13px] font-bold text-white">Secure System</p>
                  <p className="mt-1.5 text-[10.5px] leading-[18px] text-white/50">
                    Protected healthcare administration
                  </p>
                </div>

                <div className="rounded-[18px] border border-white/[0.1] bg-white/[0.075] p-4.5 backdrop-blur-md">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[13px] bg-white/[0.11] text-[#D8CFFF]">
                    <Stethoscope size={20} />
                  </div>
                  <p className="text-[13px] font-bold text-white">Medical Operations</p>
                  <p className="mt-1.5 text-[10.5px] leading-[18px] text-white/50">
                    Connected medical workflows
                  </p>
                </div>
              </div>
            </div>

           
          </div>

          {/* RIGHT LOGIN SECTION */}
          <div className="flex items-center justify-center bg-white px-6 py-10 sm:px-12 lg:px-14">
            <div className="w-full max-w-[405px]">
              {/* Mobile logo */}
              <div className="mb-9 flex items-center gap-3 lg:hidden">
                <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#5B2BD4] to-[#673de6] text-white shadow-[0_10px_28px_rgba(103,61,230,0.25)]">
                  <HeartPulse size={24} />
                </div>
                <div>
                  <p className="text-[19px] font-extrabold tracking-[0.08em] text-[#2E1A5E]">
                    ODCOM
                  </p>
                  <p className="text-[9px] font-bold tracking-[0.15em] text-[#8B7BB5]">
                    HEALTHCARE MANAGEMENT
                  </p>
                </div>
              </div>

              <div className="mb-7 hidden lg:block">
                <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[17px] border border-[#E9E2FF] bg-[#F3EEFF] text-[#673de6]">
                  <Activity size={24} strokeWidth={2.1} />
                </div>
              </div>

              <div className="mb-9">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#673de6]">
                    Secure Portal
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#C4B5FD]" />
                  <span className="text-[10px] font-semibold text-slate-400">
                    ODCom
                  </span>
                </div>

                <h2 className="text-[31px] font-bold tracking-[-0.035em] text-[#2E1A5E]">
                  Welcome back
                </h2>

                
              </div>

              {error && (
                <div className="mb-5 flex items-start gap-3 rounded-[14px] border border-red-100 bg-red-50 px-4 py-3.5">
                  <div className="mt-[6px] h-2 w-2 shrink-0 rounded-full bg-red-500" />
                  <p className="text-[12px] font-semibold leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.04em] text-[#5C4B7A]">
                    Employee ID / Email
                  </label>
                  <div className="group relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#A78BFA] transition-colors duration-200 group-focus-within:text-[#673de6]">
                      <Mail size={18} strokeWidth={1.9} />
                    </div>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-[55px] w-full rounded-[14px] border border-[#E4DCFF] bg-[#FCFAFF] pl-11 pr-4 text-[13.5px] font-medium text-[#2E1A5E] outline-none transition-all duration-200 placeholder:font-normal placeholder:text-[#B8A9D9] hover:border-[#C4B5FD] focus:border-[#673de6] focus:bg-white focus:ring-4 focus:ring-[#673de6]/[0.12]"
                      placeholder="Enter employee email"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#5C4B7A]">
                      Password
                    </label>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#A78BFA]">
                      <LockKeyhole size={11} />
                      Secure
                    </div>
                  </div>
                  <div className="group relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#A78BFA] transition-colors duration-200 group-focus-within:text-[#673de6]">
                      <LockKeyhole size={18} strokeWidth={1.9} />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-[55px] w-full rounded-[14px] border border-[#E4DCFF] bg-[#FCFAFF] pl-11 pr-12 text-[13.5px] font-medium text-[#2E1A5E] outline-none transition-all duration-200 placeholder:font-normal placeholder:text-[#B8A9D9] hover:border-[#C4B5FD] focus:border-[#673de6] focus:bg-white focus:ring-4 focus:ring-[#673de6]/[0.12]"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#A78BFA] transition-colors hover:text-[#673de6]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={18} strokeWidth={1.9} />
                      ) : (
                        <Eye size={18} strokeWidth={1.9} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group mt-1 flex h-[55px] w-full items-center justify-center gap-2.5 rounded-[14px] bg-gradient-to-r from-[#5B2BD4] to-[#673de6] text-[13.5px] font-bold text-white shadow-[0_11px_28px_rgba(103,61,230,0.28)] transition-all duration-200 hover:-translate-y-[1px] hover:shadow-[0_15px_34px_rgba(103,61,230,0.35)] active:translate-y-0 disabled:pointer-events-none disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-[19px] w-[19px] animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Login to ODCom</span>
                      <ArrowRight
                        size={17}
                        strokeWidth={2.4}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              

             
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;







// import React, { useState } from "react";
// import {
//   ArrowRight,
//   Eye,
//   EyeOff,
//   Loader2,
//   Lock,
//   User,
//   ShieldCheck,
//   HeartPulse,
//   Activity,
//   Stethoscope,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";

// const API_BASE =
//   import.meta.env.VITE_API_BASE_URL || "http://localhost:9000/api";

// /**
//  * Custom Scalable Vector Logo for Somniate Tech (Blue & Emerald Accent Theme)
//  */
// const SomniateTechLogo = () => (
//   <div className="inline-flex items-center justify-center select-none">
//     {/* Geometric 'ST' Monogram */}
//     <svg
//       width="38"
//       height="42"
//       viewBox="0 0 64 70"
//       fill="none"
//       xmlns="http://www.w3.org/2000/svg"
//       className="shrink-0"
//     >
//       {/* Top Serif 'T' in Medical Navy Blue */}
//       <path
//         d="M27 7H55V15H53.2C52.6 10.5 50.5 9.2 46 9.2H43V39.5C43 43.2 44.2 44.2 47.5 44.5V46H34.5V44.5C37.8 44.2 39 43.2 39 39.5V9.2H36C31.5 9.2 29.4 10.5 28.8 15H27V7Z"
//         fill="#004A8F"
//       />
//       {/* Isometric 'S' Ribbon in Deep Medical Blue */}
//       <path
//         d="M32 18L10 31.5V39.5L26 49L16 55V62.5L34 51.5V43.5L18 34L32 25.5V18Z"
//         fill="#004A8F"
//       />
//       {/* Isometric 'S' Left Emerald Green Accent */}
//       <path d="M10 43.5L15 46.5V62.5L10 65.5V43.5Z" fill="#009B63" />
//     </svg>

//     {/* Vertical Divider */}
//     <div className="mx-3 h-9 w-[1.2px] bg-[#CBD8E6]" />

//     {/* Brand Wordmark & Tagline */}
//     <div className="flex flex-col text-left">
//       <div className="flex items-center gap-1.5 text-[18px] font-extrabold leading-none tracking-[0.02em]">
//         <span className="text-[#004A8F]">SOMNIATE</span>
//         <span className="text-[#009B63]">TECH</span>
//       </div>
//       <span className="mt-1 text-[7.5px] font-bold tracking-[0.21em] text-[#52657A] uppercase">
//         WHERE IDEAS MEET INNOVATION
//       </span>
//     </div>
//   </div>
// );

// const LoginView = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [rememberMe, setRememberMe] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [showPassword, setShowPassword] = useState(false);

//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (isLoading) return;

//     setIsLoading(true);
//     setError("");

//     try {
//       const response = await fetch(`${API_BASE}/api/auth/login`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           email: email.trim().toLowerCase(),
//           password,
//         }),
//       });

//       const text = await response.text();
//       let data = {};

//       try {
//         data = text ? JSON.parse(text) : {};
//       } catch (parseError) {
//         console.error("JSON Parse Error:", parseError);
//       }

//       if (!response.ok) {
//         throw new Error(data.message || "Invalid email or password");
//       }

//       localStorage.setItem("token", data.token);
//       localStorage.setItem("user", JSON.stringify(data.user));

//       navigate("/admin-dashboard", { replace: true });
//     } catch (err) {
//       console.error("Login Error:", err);
//       setError(err.message || "Unable to login. Please try again later.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div
//       className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F2F7FC] via-[#ECF6F3] to-[#E6F2FA] px-4 py-10"
//       style={{ fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif" }}
//     >
//       {/* Subtle Ambient Soft Blue & Emerald Glows */}
//       <div className="pointer-events-none absolute inset-0">
//         <div className="absolute left-[8%] top-[14%] h-[380px] w-[380px] rounded-full bg-[#0066B3]/[0.08] blur-3xl" />
//         <div className="absolute bottom-[10%] right-[10%] h-[420px] w-[420px] rounded-full bg-[#009B63]/[0.08] blur-3xl" />
//       </div>

//       {/* Main Two-Column Centered Container */}
//       <div className="relative z-10 mx-auto grid w-full max-w-[1040px] grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
        
//         {/* =====================================================
//             LEFT SIDE: CLEAN HEALTHCARE BRAND MESSAGING (NO EQUIPMENT IMAGE)
//         ====================================================== */}
//         <div className="hidden flex-col items-start text-left lg:flex">
//           <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#CDE3F5] bg-white/80 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#004A8F] shadow-sm backdrop-blur-sm">
//             <span className="h-2 w-2 rounded-full bg-[#009B63]" />
//             Healthcare Operations &amp; Clinical Management
//           </div>

//           <h2 className="text-[36px] font-extrabold leading-[1.18] tracking-[-0.025em] text-[#004A8F]">
//             Manage Healthcare{" "}
//             <span className="text-[#009B63]">Operations Efficiently</span>
//           </h2>

//           <p className="mt-3.5 max-w-[430px] text-[14px] leading-relaxed text-[#4A5E73]">
//             Access your clinical dashboard to track patient care, medical
//             equipment rentals, care centers, and hospital workflows with
//             complete confidence.
//           </p>

//           {/* 3 Trust Pillars Matching Reference Bottom Bar */}
//           <div className="mt-8 grid w-full max-w-[440px] grid-cols-3 divide-x divide-[#CBD8E6] rounded-2xl border border-[#DCE8F2] bg-white/85 py-4 shadow-[0_10px_30px_rgba(0,74,143,0.05)] backdrop-blur-sm">
//             <div className="flex flex-col items-center px-3 text-center">
//               <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3FB] text-[#004A8F]">
//                 <Activity size={18} strokeWidth={2.2} />
//               </div>
//               <span className="text-[11.5px] font-bold leading-tight text-[#004A8F]">
//                 Track
//                 <br />
//                 Operations
//               </span>
//             </div>

//             <div className="flex flex-col items-center px-3 text-center">
//               <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F7F0] text-[#009B63]">
//                 <Stethoscope size={18} strokeWidth={2.2} />
//               </div>
//               <span className="text-[11.5px] font-bold leading-tight text-[#004A8F]">
//                 Clinical
//                 <br />
//                 Workflows
//               </span>
//             </div>

//             <div className="flex flex-col items-center px-3 text-center">
//               <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3FB] text-[#004A8F]">
//                 <ShieldCheck size={18} strokeWidth={2.2} />
//               </div>
//               <span className="text-[11.5px] font-bold leading-tight text-[#004A8F]">
//                 Manage with
//                 <br />
//                 Confidence
//               </span>
//             </div>
//           </div>

//           <div className="mt-6 flex items-center gap-2 text-[12px] font-semibold text-[#52657A]">
//             <HeartPulse size={15} className="text-[#009B63]" />
//             <span>Delivering reliable digital infrastructure for modern care</span>
//           </div>
//         </div>

//         {/* =====================================================
//             RIGHT SIDE: WHITE FLOATING LOGIN CARD
//         ====================================================== */}
//         <div className="mx-auto w-full max-w-[420px]">
//           <div className="rounded-[24px] border border-[#E2ECF5] bg-white px-7 py-9 shadow-[0_20px_60px_rgba(0,74,143,0.09)] sm:px-9 sm:py-10">
            
//             {/* Brand Logo Centered */}
//             <div className="flex justify-center">
//               <SomniateTechLogo />
//             </div>

//             {/* Welcome Heading */}
//             <div className="mt-6 text-center">
//               <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#004A8F]">
//                 Welcome <span className="text-[#009B63]">Back</span>
//               </h1>
//               <p className="mt-1 text-[12.5px] font-medium text-[#5E7185]">
//                 Sign in to your Somniate Tech Healthcare account
//               </p>
//             </div>

//             {/* Error Banner */}
//             {error && (
//               <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
//                 <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
//                 <p className="text-[12px] font-semibold text-red-600">
//                   {error}
//                 </p>
//               </div>
//             )}

//             {/* Login Form */}
//             <form onSubmit={handleSubmit} className="mt-6 space-y-4">
//               {/* Email Input */}
//               <div>
//                 <label className="mb-1.5 block text-[11.5px] font-bold text-[#1E354D]">
//                   Email
//                 </label>
//                 <div className="relative">
//                   <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#5E7B99]">
//                     <User size={16} strokeWidth={2} />
//                   </div>
//                   <input
//                     type="text"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="doctor@somniatetech.com"
//                     autoComplete="email"
//                     required
//                     className="h-[46px] w-full rounded-[11px] border border-[#DCE7F2] bg-[#F2F7FC] pl-10 pr-4 text-[13.5px] font-medium text-[#0F2942] outline-none transition-all placeholder:text-[#8399B0] focus:border-[#0066B3] focus:bg-white focus:ring-4 focus:ring-[#0066B3]/15"
//                   />
//                 </div>
//               </div>

//               {/* Password Input */}
//               <div>
//                 <label className="mb-1.5 block text-[11.5px] font-bold text-[#1E354D]">
//                   Password
//                 </label>
//                 <div className="relative">
//                   <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#5E7B99]">
//                     <Lock size={16} strokeWidth={2} />
//                   </div>
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     placeholder="••••••••••••"
//                     autoComplete="current-password"
//                     required
//                     className="h-[46px] w-full rounded-[11px] border border-[#DCE7F2] bg-[#F2F7FC] pl-10 pr-10 text-[13.5px] font-medium text-[#0F2942] outline-none transition-all placeholder:text-[#8399B0] focus:border-[#0066B3] focus:bg-white focus:ring-4 focus:ring-[#0066B3]/15"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword((prev) => !prev)}
//                     aria-label={showPassword ? "Hide password" : "Show password"}
//                     className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#5E7B99] transition-colors hover:text-[#004A8F]"
//                   >
//                     {showPassword ? (
//                       <EyeOff size={16} strokeWidth={2} />
//                     ) : (
//                       <Eye size={16} strokeWidth={2} />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               {/* Remember Me & Forgot Password Row */}
//               <div className="flex items-center justify-between pt-0.5 text-[11.5px]">
//                 <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#4A5E73] select-none">
//                   <input
//                     type="checkbox"
//                     checked={rememberMe}
//                     onChange={(e) => setRememberMe(e.target.checked)}
//                     className="h-3.5 w-3.5 rounded border-slate-300 text-[#0066B3] focus:ring-[#0066B3]/30"
//                   />
//                   <span>Remember me</span>
//                 </label>

//                 <button
//                   type="button"
//                   onClick={() =>
//                     setError(
//                       "Please contact your healthcare IT administrator to reset your password."
//                     )
//                   }
//                   className="font-semibold text-[#0066B3] transition-colors hover:text-[#009B63]"
//                 >
//                   Forgot password?
//                 </button>
//               </div>

//               {/* Medical Blue-to-Emerald Gradient Sign In Button */}
//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="group mt-2 flex h-[48px] w-full items-center justify-center gap-2 rounded-[11px] bg-gradient-to-r from-[#004A8F] via-[#006EB3] to-[#009B63] text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(0,74,143,0.25)] transition-all duration-200 hover:-translate-y-[1px] hover:shadow-[0_14px_30px_rgba(0,155,99,0.3)] active:translate-y-0 disabled:pointer-events-none disabled:opacity-70"
//               >
//                 {isLoading ? (
//                   <>
//                     <Loader2 className="h-4 w-4 animate-spin" />
//                     <span>Signing In...</span>
//                   </>
//                 ) : (
//                   <>
//                     <span>Sign In</span>
//                     <ArrowRight
//                       size={16}
//                       strokeWidth={2.5}
//                       className="transition-transform duration-200 group-hover:translate-x-1"
//                     />
//                   </>
//                 )}
//               </button>
//             </form>

//             {/* Bottom Divider & Support Info */}
//             <div className="mt-6 border-t border-[#EAF1F8] pt-5 text-center">
//               <p className="text-[11px] font-medium text-[#6B7E91]">
//                 Authorized Clinical &amp; Medical Staff Only
//               </p>
//               <p className="mt-1.5 text-[12px] font-bold text-[#009B63]">
//                 HIPAA &amp; Medical Data Protected
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LoginView;