// app/change-password/page.tsx
"use client";
import { useSyncExternalStore, useState, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  KeyIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import ScatterField from "../components/ScatterField";

const subscribeToHydration = () => () => {};
const hydrated = () => true;
const serverHydrated = () => false;

export default function ChangePasswordPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [alert, setAlert] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);
  const mounted = useSyncExternalStore(subscribeToHydration, hydrated, serverHydrated);


  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("adminToken");
      const adminData = localStorage.getItem("adminData");

      if (!token || !adminData) {
        router.push("/");
        return;
      }

      try {
        const data = JSON.parse(adminData);
        if (data.passwordChangeRequired === false) {
          router.push("/dashboard");
          return;
        }
      } catch (error) {
        console.error("Error parsing admin data:", error);
      }

      setIsAuthorized(true);
      setIsLoadingAuth(false);
    };

    checkAuth();
  }, [router]);

  const showAlert = (type: "success" | "error" | "info", message: string) => {
    setAlert({ type, message });
    setTimeout(() => {
      setAlert(null);
    }, 5000);
  };

  const validatePassword = (password: string) => {
    const errors = [];
    if (password.length < 8) errors.push("at least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("one uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("one lowercase letter");
    if (!/[0-9]/.test(password)) errors.push("one number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("one special character");
    return errors;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      showAlert("error", "Please fill in all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert("error", "New passwords do not match");
      return;
    }

    if (newPassword === oldPassword) {
      showAlert("error", "New password must be different from current password");
      return;
    }

    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      showAlert("error", `Password must contain: ${passwordErrors.join(", ")}`);
      return;
    }

    setLoading(true);
    setAlert(null);

    try {
      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          oldPassword: oldPassword,
          newPassword: newPassword,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        showAlert("error", "Server error. Please try again later.");
        setLoading(false);
        return;
      }

      if (response.ok) {
        showAlert("success", "Password changed successfully! Redirecting...");

        try {
          const adminData = JSON.parse(localStorage.getItem("adminData") || "{}");
          adminData.passwordChangeRequired = false;
          localStorage.setItem("adminData", JSON.stringify(adminData));
        } catch (error) {
          console.error("Error updating admin data:", error);
        }

        setTimeout(() => {
          router.push("/dashboard");
        }, 2000);
      } else {
        const errorMessage = data.message || data.error || "Failed to change password";
        showAlert("error", errorMessage);
        setLoading(false);
      }
    } catch (error) {
      console.error("Change password error:", error);
      if (error instanceof Error && error.message === "Failed to fetch") {
        showAlert("error", "Cannot connect to server. Check your connection.");
      } else {
        showAlert("error", "An unexpected error occurred. Please try again.");
      }
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    setAlert(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (token) {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        if (!response.ok) {
          console.error("Logout API error:", await response.text());
        }
      }
    } catch (error) {
      console.error("Logout error:", error);
    }

    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    router.push("/");
  };

  const alertPortal = mounted && alert ? createPortal(
      <div className="fixed top-5 left-1/2 z-[9999] w-[90%] -translate-x-1/2 sm:w-auto sm:min-w-[320px]">
        <div
          className={`flex items-start gap-3 rounded-lg border p-3.5 shadow-lg ${
            alert.type === "success"
              ? "border-[#C6DDD0] bg-[#F2F8F4] text-[#1B5C3B]"
              : alert.type === "error"
              ? "border-[#EBC9C4] bg-[#FBF2F1] text-[#7E1D13]"
              : "border-[#E3DDD5] bg-[#F6F3EE] text-[#1C1A1F]"
          }`}
        >
          {alert.type === "success" ? (
            <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <ExclamationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div className="flex-1 text-[13px] font-medium">
            {alert.message}
          </div>
        </div>
      </div>,
      document.body
    ) : null;

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-[#F6F3EE]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#E3DDD5] border-t-[#B4552D]"></div>
          <p className="text-[13px] text-[#6B6470]">Verifying access…</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  const inputClass =
    "w-full rounded-md border border-[#E3DDD5] bg-white px-3.5 py-2.5 text-[15px] text-[#1C1A1F] placeholder:text-[#A39C93] transition-colors hover:border-[#CFC6B9] focus:border-[#B4552D] focus:outline-none focus:ring-[3px] focus:ring-[#B4552D]/12 disabled:cursor-not-allowed disabled:bg-[#F5F2ED] disabled:text-[#7A7370]";

  return (
    <>
      {alertPortal}

      <main className="relative grid min-h-dvh w-full grid-rows-[auto_1fr] bg-[#F6F3EE] font-[family-name:var(--font-sora)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:grid-rows-1">
        <ScatterField />

        {/* Compact brand header (mobile) */}
        <header className="relative z-10 overflow-hidden bg-[#231A1C] px-6 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-[#F2ECE2] sm:px-10 lg:hidden">
          <div className="relative mx-auto flex max-w-md items-center justify-between">
            <div className="flex items-center gap-3">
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

        {/* Brand panel (desktop) */}
        <aside className="relative hidden overflow-hidden bg-[#231A1C] text-[#F2ECE2] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
          {/* Subtle grid background */}
          <div className="absolute inset-0 opacity-20">
            <svg className="h-full w-full" aria-hidden="true">
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="#C9A24B" strokeWidth="0.5" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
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
              Security
            </p>
            <h2 className="mt-5 text-3xl font-medium leading-[1.15] tracking-tight xl:text-[2.6rem]">
              Update your credentials to secure your session.
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-[#A69C92]">
              You are required to update your password before accessing the
              admin dashboard. This helps keep your account and the platform
              secure.
            </p>
          </div>

          <p className="relative z-10 text-[11px] uppercase tracking-[0.14em] text-[#6E645C]">
            Restricted access · Authorised staff only
          </p>
        </aside>

        {/* Form panel */}
        <section className="relative z-10 flex flex-col justify-center px-6 py-10 pb-[calc(env(safe-area-inset-bottom)+2rem)] sm:px-10 sm:py-14 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-[380px]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#A39C93]">
              Security Update
            </p>
            <h1 className="mt-3 text-[26px] font-semibold leading-tight tracking-tight text-[#1C1A1F] sm:text-[28px]">
              Change password
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6B6470]">
              Enter your current password and choose a new one.
            </p>

            <form onSubmit={handleChangePassword} className="mt-7 space-y-4" noValidate>
              {/* Current Password */}
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C1A1F]">
                  Current password
                </label>
                <div className="relative">
                  <input
                    type={showOldPassword ? "text" : "password"}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className={`${inputClass} pr-11`}
                    placeholder="Enter current password"
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-[#A39C93] transition-colors hover:text-[#1C1A1F]"
                  >
                    {showOldPassword ? (
                      <EyeSlashIcon className="h-[18px] w-[18px]" />
                    ) : (
                      <EyeIcon className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C1A1F]">
                  New password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${inputClass} pr-11`}
                    placeholder="Create new password"
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-[#A39C93] transition-colors hover:text-[#1C1A1F]"
                  >
                    {showNewPassword ? (
                      <EyeSlashIcon className="h-[18px] w-[18px]" />
                    ) : (
                      <EyeIcon className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C1A1F]">
                  Confirm new password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`${inputClass} pr-11`}
                    placeholder="Confirm new password"
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-[#A39C93] transition-colors hover:text-[#1C1A1F]"
                  >
                    {showConfirmPassword ? (
                      <EyeSlashIcon className="h-[18px] w-[18px]" />
                    ) : (
                      <EyeIcon className="h-[18px] w-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Password requirements & strength */}
              <div className="rounded-md bg-white p-3 border border-[#E3DDD5]">
                <p className="text-[12px] font-medium text-[#1C1A1F] mb-2">
                  Password requirements
                </p>
                <ul className="space-y-1.5 text-[12px] text-[#6B6470]">
                  <li className="flex items-center gap-1.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${newPassword.length >= 8 ? 'bg-green-500' : 'bg-[#CFC6B9]'}`} />
                    At least 8 characters
                  </li>
                  <li className="flex items-center gap-1.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${/[A-Z]/.test(newPassword) ? 'bg-green-500' : 'bg-[#CFC6B9]'}`} />
                    One uppercase letter
                  </li>
                  <li className="flex items-center gap-1.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${/[a-z]/.test(newPassword) ? 'bg-green-500' : 'bg-[#CFC6B9]'}`} />
                    One lowercase letter
                  </li>
                  <li className="flex items-center gap-1.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${/[0-9]/.test(newPassword) ? 'bg-green-500' : 'bg-[#CFC6B9]'}`} />
                    One number
                  </li>
                  <li className="flex items-center gap-1.5">
                    <div className={`h-1.5 w-1.5 rounded-full ${/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? 'bg-green-500' : 'bg-[#CFC6B9]'}`} />
                    One special character
                  </li>
                </ul>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutLoading || loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-md border border-[#E3DDD5] bg-white px-4 py-3 text-[14px] font-medium text-[#6B6470] transition-colors hover:bg-[#F6F3EE] hover:text-[#1C1A1F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {logoutLoading ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Logging out…
                    </>
                  ) : (
                    <>
                      <ArrowRightOnRectangleIcon className="h-[18px] w-[18px]" />
                      Logout
                    </>
                  )}
                </button>

                <button
                  type="submit"
                  disabled={loading || logoutLoading}
                  className="flex flex-[1.5] items-center justify-center gap-2 rounded-md bg-[#1C1A1F] px-4 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#2B282E] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Updating…
                    </>
                  ) : (
                    <>
                      <KeyIcon className="h-[18px] w-[18px]" />
                      Update password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}