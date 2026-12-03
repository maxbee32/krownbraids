// app/page.tsx
"use client";
import { useState, useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import ScatterField from "./components/ScatterField";

type Notice = { type: "success" | "error"; message: string } | null;

const decodeToken = (token: string) => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

/** Subtle system grid — reads as "console", not "salon" */
function SystemGrid() {
  const uid = useId().replace(/:/g, "");
  const grid = `grid-${uid}`;
  const fade = `fade-${uid}`;
  const mask = `mask-${uid}`;
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={grid} width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M40 0H0V40"
            fill="none"
            stroke="#C9A24B"
            strokeWidth="0.5"
            opacity="0.35"
          />
        </pattern>
        <radialGradient id={fade} cx="0.7" cy="0.5" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={mask}>
          <rect width="100%" height="100%" fill={`url(#${fade})`} />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#${grid})`}
        mask={`url(#${mask})`}
      />
    </svg>
  );
}

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (localStorage.getItem("adminToken")) router.push("/dashboard");
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setNotice({ type: "error", message: "Enter your email and password." });
      return;
    }
    setLoading(true);
    setNotice(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      let data;
      try {
        data = JSON.parse(await response.text());
      } catch {
        setNotice({
          type: "error",
          message: "The server sent an unexpected response. Try again.",
        });
        setLoading(false);
        return;
      }

      if (!response.ok) {
        let message =
          data.message || data.error || "Sign in failed. Try again.";
        if (response.status === 401)
          message = "Incorrect email or password.";
        else if (response.status === 404)
          message = "No account found for this email. Contact support.";
        else if (response.status >= 500)
          message = "Something went wrong on our side. Try again shortly.";
        setNotice({ type: "error", message });
        setLoading(false);
        return;
      }

      if (!data.token) {
        setNotice({
          type: "error",
          message: "Sign in did not return a session. Try again.",
        });
        setLoading(false);
        return;
      }

      localStorage.setItem("adminToken", data.token);

      const user = data.user || data.data?.user || {};
      const decoded = decodeToken(data.token);
      const fullName =
        user.fullName ||
        user.name ||
        [user.firstName, user.lastName].filter(Boolean).join(" ") ||
        decoded?.fullName ||
        decoded?.name ||
        decoded?.sub?.split("@")[0] ||
        "Admin";
      const passwordChangeRequired = Boolean(
        data.passwordChangeRequired || user.passwordChangeRequired
      );

      localStorage.setItem(
        "adminData",
        JSON.stringify({
          fullName,
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || data.email || email,
          role: user.role || data.role || "SUPER_ADMIN",
          passwordChangeRequired,
        })
      );

      setNotice({ type: "success", message: "Signed in. Opening console…" });
      router.push(passwordChangeRequired ? "/change-password" : "/dashboard");
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error && error.message === "Failed to fetch"
            ? "Can't reach the server. Check your connection and try again."
            : "Something unexpected happened. Try again.",
      });
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-md border border-[#E3DDD5] bg-white px-3.5 py-2.5 text-[15px] text-[#1C1A1F] placeholder:text-[#A39C93] transition-colors hover:border-[#CFC6B9] focus:border-[#B4552D] focus:outline-none focus:ring-[3px] focus:ring-[#B4552D]/12 disabled:cursor-not-allowed disabled:bg-[#F5F2ED] disabled:text-[#7A7370]";

  return (
    <main className="relative grid min-h-dvh w-full grid-rows-[auto_1fr] bg-[#F6F3EE] font-[family-name:var(--font-sora)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:grid-rows-1">
      <ScatterField />

      {/* Compact brand header (mobile & tablet) */}
      <header className="relative z-10 overflow-hidden bg-[#231A1C] px-6 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-[#F2ECE2] sm:px-10 lg:hidden">
        <div className="relative mx-auto flex max-w-md items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile Logo */}
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[4px] shadow-sm">
              <Image
                src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                alt="Krownbraids"
                width={36}
                height={36}
                priority
                className="h-full w-full object-cover"
              />
            </span>
            <span className="text-[16px] font-semibold tracking-tight">
              Krownbraids
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#8E8378]">
            Admin
          </span>
        </div>
      </header>

      {/* Brand panel — admin console identity */}
      <aside className="relative hidden overflow-hidden bg-[#231A1C] text-[#F2ECE2] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <SystemGrid />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {/* Desktop Logo */}
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[6px] shadow-sm">
              <Image
                src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                alt="Krownbraids"
                width={48}
                height={48}
                priority
                className="h-full w-full object-cover"
              />
            </span>
            <span className="text-[18px] font-semibold tracking-tight">
              Krownbraids
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#8E8378]">
            Admin Console
          </span>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A24B]">
            Operations
          </p>
          <h2 className="mt-5 text-3xl font-medium leading-[1.15] tracking-tight xl:text-[2.6rem]">
            Manage the accounts that keep the platform running.
          </h2>
          <p className="mt-6 text-[15px] leading-relaxed text-[#A69C92]">
            Create users, control permissions, review activity, and keep
            everything secure — from one restricted console.
          </p>

          {/* Honest capability list — no invented metrics */}
          <ul className="mt-10 space-y-3 border-t border-white/10 pt-6 text-[13.5px] text-[#A69C92]">
            <li className="flex items-start gap-2.5">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#C9A24B]" />
              Role-based access for every staff member
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#C9A24B]" />
              Full audit trail on account and permission changes
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#C9A24B]" />
              Session control and forced password rotation
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-[11px] uppercase tracking-[0.14em] text-[#6E645C]">
          Restricted access · Authorised staff only
        </p>
      </aside>

      {/* Form panel */}
      <section className="relative z-10 flex flex-col justify-center px-6 py-10 pb-[calc(env(safe-area-inset-bottom)+2rem)] sm:px-10 sm:py-14 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-[380px]">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#A39C93]">
            Sign in
          </p>
          <h1 className="mt-3 text-[26px] font-semibold leading-tight tracking-tight text-[#1C1A1F] sm:text-[28px]">
            Welcome back
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#6B6470]">
            Enter your credentials to continue.
          </p>

          {notice && (
            <div
              role={notice.type === "error" ? "alert" : "status"}
              className={`mt-6 flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-[13.5px] ${
                notice.type === "error"
                  ? "border-[#EBC9C4] bg-[#FBF2F1] text-[#7E1D13]"
                  : "border-[#C6DDD0] bg-[#F2F8F4] text-[#1B5C3B]"
              }`}
            >
              {notice.type === "error" ? (
                <ExclamationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <p>{notice.message}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-7 space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[13px] font-medium text-[#1C1A1F]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (notice?.type === "error") setNotice(null);
                }}
                className={inputClass}
                placeholder="you@krownbraids.com"
                inputMode="email"
                autoComplete="email"
                disabled={loading}
                required
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <label
                  htmlFor="password"
                  className="block text-[13px] font-medium text-[#1C1A1F]"
                >
                  Password
                </label>
                <button
                  type="button"
                  className="text-[13px] font-medium text-[#B4552D] underline-offset-4 hover:underline"
                >
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (notice?.type === "error") setNotice(null);
                  }}
                  className={`${inputClass} pr-11`}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-[#A39C93] transition-colors hover:text-[#1C1A1F]"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-[18px] w-[18px]" />
                  ) : (
                    <EyeIcon className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-1 text-[13px] text-[#6B6470]">
              <input
                type="checkbox"
                className="h-3.5 w-3.5 rounded border-[#CFC6B9] text-[#B4552D] focus:ring-[#B4552D]/30"
              />
              Keep me signed in on this device
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#1C1A1F] px-4 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#2B282E] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              )}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="mt-8 border-t border-[#E3DDD5] pt-5">
            <p className="text-[12px] leading-relaxed text-[#A39C93]">
              Need help with access? Contact{" "}
              <a
                href="mailto:admin@krownbraids.com"
                className="font-medium text-[#6B6470] underline-offset-4 hover:underline"
              >
                admin@krownbraids.com
              </a>
            </p>
          </div>

          <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-[#A39C93]">
            © {new Date().getFullYear()} Krownbraids · Admin
          </p>
        </div>
      </section>
    </main>
  );
}