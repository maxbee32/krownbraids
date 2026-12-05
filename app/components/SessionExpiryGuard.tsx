"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const WARNING_BEFORE_EXPIRY = 60; // seconds

export default function SessionExpiryGuard() {
  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);

  const logoutStarted = useRef(false);

  // Decode the JWT expiry time
  const getTokenExpiry = useCallback((token: string): number | null => {
    try {
      const payload = token.split(".")[1];

      if (!payload) return null;

      const base64 = payload
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const decoded = JSON.parse(
        atob(base64.padEnd(base64.length + (4 - base64.length % 4) % 4, "="))
      );

      if (!decoded.exp) return null;

      return decoded.exp * 1000;
    } catch {
      return null;
    }
  }, []);

  // Sign out the admin
  const logout = useCallback(async () => {
    if (logoutStarted.current) return;

    logoutStarted.current = true;

    const token = localStorage.getItem("adminToken");

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminRefreshToken");
      localStorage.removeItem("adminData");

      window.location.replace("/");
    }
  }, []);

  useEffect(() => {

    const checkSession = () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        void logout();
        return;
      }

      const expiry = getTokenExpiry(token);

      if (!expiry) {
        void logout();
        return;
      }

      const remainingSeconds = Math.ceil(
        (expiry - Date.now()) / 1000
      );

      if (remainingSeconds <= 0) {
        setSecondsLeft(0);
        void logout();
        return;
      }

      if (remainingSeconds <= WARNING_BEFORE_EXPIRY) {
        setShowWarning(true);
        setSecondsLeft(remainingSeconds);
      } else {
        setShowWarning(false);
      }
    };

    checkSession();

    const interval = setInterval(checkSession, 1000);

    return () => clearInterval(interval);
  }, [getTokenExpiry, logout]);

  if (!showWarning) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-expiry-title"
        aria-describedby="session-expiry-description"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/20"
      >
        {/* Modal Header */}
        <div className="border-b border-slate-100 px-7 pb-6 pt-7">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 ring-1 ring-blue-100">
            <svg
              className="h-7 w-7 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                d="M12 8v4m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3Z"
              />
            </svg>
          </div>

          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600">
              Session expiring
            </span>
          </div>

          <h2
            id="session-expiry-title"
            className="text-xl font-bold tracking-tight text-slate-900"
          >
            Your session is about to expire
          </h2>

          <p
            id="session-expiry-description"
            className="mt-2 text-sm leading-6 text-slate-500"
          >
            For security reasons, your admin session will expire soon.
            Sign in again to continue working.
          </p>
        </div>

        {/* Countdown */}
        <div className="px-7 py-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Time remaining
            </p>

            <p
              aria-live="off"
              className={`mt-2 font-mono text-4xl font-bold tracking-tight tabular-nums ${
                secondsLeft <= 15 ? "text-red-600" : "text-blue-600"
              }`}
            >
              00:{String(secondsLeft).padStart(2, "0")}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Your session will automatically end when the timer reaches zero.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void logout()}

              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sign out
            </button>

            <button
              type="button"
              onClick={() => void logout()}

              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Sign in again
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-7 py-3">
          <p className="text-center text-[11px] text-slate-400">
            Krownbraids Admin · Secure session management
          </p>
        </div>
      </div>
    </div>
  );
}
