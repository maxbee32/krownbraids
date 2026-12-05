
"use client";

import {
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
  HomeIcon,
  CalendarIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  Cog6ToothIcon,
  TruckIcon,
  ClockIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  UserPlusIcon,
  TagIcon,
  CreditCardIcon,
  PhotoIcon,
  CubeIcon,
  BellIcon,
  BanknotesIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

import SessionExpiryGuard from "./SessionExpiryGuard";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
}

interface Notification {
  id: string | number;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

const navItems = [
  { name: "Dashboard", icon: HomeIcon, href: "/dashboard" },
  { name: "Bookings", icon: CalendarIcon, href: "/dashboard/bookings" },
  { name: "Salons", icon: BuildingOfficeIcon, href: "/dashboard/salons" },
  { name: "Suppliers", icon: TruckIcon, href: "/dashboard/suppliers" },
  { name: "Customers", icon: UserGroupIcon, href: "/dashboard/customers" },
  { name: "Users", icon: UserPlusIcon, href: "/dashboard/users" },
  { name: "Service Categories", icon: TagIcon, href: "/dashboard/categories" },
  { name: "AI Braids Style", icon: PhotoIcon, href: "/dashboard/braids" },
  { name: "Salon Plans", icon: CreditCardIcon, href: "/dashboard/subscriptions" },
  {
    name: "Supplier Plans",
    icon: CubeIcon,
    href: "/dashboard/supplier-subscriptions",
  },
  {
    name: "Payments & Finance",
    icon: BanknotesIcon,
    href: "/dashboard/payments",
  },
  { name: "Admin", icon: Cog6ToothIcon, href: "/dashboard/admin" },
];

// Handles common response formats from the backend.
function extractNotifications(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const result = payload as Record<string, unknown>;

  if (Array.isArray(result.notifications)) {
    return result.notifications;
  }

  if (Array.isArray(result.data)) {
    return result.data;
  }

  if (
    result.data &&
    typeof result.data === "object" &&
    Array.isArray((result.data as Record<string, unknown>).notifications)
  ) {
    return (result.data as Record<string, unknown>).notifications as unknown[];
  }

  if (Array.isArray(result.content)) {
    return result.content;
  }

  return [];
}

function normaliseNotification(item: unknown): Notification | null {
  if (!item || typeof item !== "object") {
    return null;
  }

  const notification = item as Record<string, unknown>;

  const id =
    notification.id ??
    notification.notificationId ??
    notification.uuid;

  if (id === undefined || id === null) {
    return null;
  }

  const title =
    notification.title ??
    notification.subject ??
    notification.type ??
    "Notification";

  const message =
    notification.message ??
    notification.description ??
    notification.body ??
    notification.content ??
    "";

  // Support different backend read/unread property names.
  let unread = true;

  if (typeof notification.unread === "boolean") {
    unread = notification.unread;
  } else if (typeof notification.isRead === "boolean") {
    unread = !notification.isRead;
  } else if (typeof notification.read === "boolean") {
    unread = !notification.read;
  } else if (
    typeof notification.status === "string" &&
    notification.status.toLowerCase() === "read"
  ) {
    unread = false;
  }

  const dateValue =
    notification.createdAt ??
    notification.created_at ??
    notification.timestamp ??
    notification.date;

  let time = "Recently";

  if (dateValue) {
    const date = new Date(String(dateValue));

    if (!Number.isNaN(date.getTime())) {
      time = date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }

  return {
    id: String(id),
    title: String(title),
    message: String(message),
    time,
    unread,
  };
}

export default function DashboardLayout({
  children,
  title,
  description,
  action,
}: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [adminName, setAdminName] = useState("Admin");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Notification states
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const [markingAllRead, setMarkingAllRead] = useState(false);
  const [markingNotificationId, setMarkingNotificationId] = useState<
    string | null
  >(null);

  const unreadCount = notifications.filter(
    (notification) => notification.unread
  ).length;

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  // Get the current admin token.
  const getAuthorization = useCallback(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      return null;
    }

    return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
  }, []);

  // Fetch notifications from your Next.js API route.
  const fetchNotifications = useCallback(async () => {
    const authorization = getAuthorization();

    if (!authorization) {
      return;
    }

    setNotificationsLoading(true);
    setNotificationsError("");

    try {
      const response = await fetch("/api/auth/notifications", {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: authorization,
        },
        cache: "no-store",
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message || "Unable to load notifications."
        );
      }

      const rawNotifications = extractNotifications(responseData);

      const formattedNotifications = rawNotifications
        .map(normaliseNotification)
        .filter((notification): notification is Notification => notification !== null);

      setNotifications(formattedNotifications);
    } catch (error) {
      console.error("Fetch notifications error:", error);

      setNotificationsError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading notifications."
      );
    } finally {
      setNotificationsLoading(false);
    }
  }, [getAuthorization]);

  // Authentication, admin information and clock.
  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.replace("/");
      return;
    }

    const readProfile = () => {
      const storedData = localStorage.getItem("adminData");

      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);

          setAdminName(
            parsed.fullName ||
              parsed.name ||
              parsed.email?.split("@")[0] ||
              "Admin"
          );
        } catch {
          setAdminName("Admin");
        }
      }
    };

    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
    };

    const pending = window.setTimeout(() => {
      readProfile();
      updateTime();
    }, 0);
    const interval = setInterval(updateTime, 60000);

    return () => {
      window.clearTimeout(pending);
      clearInterval(interval);
    };
  }, [router]);

  // Initial notification fetch and automatic refresh.
  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      return;
    }

    const pending = window.setTimeout(fetchNotifications, 0);

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => {
      window.clearTimeout(pending);
      clearInterval(interval);
    };
  }, [fetchNotifications]);

  // Close notifications when navigating.
  const [notificationPath, setNotificationPath] = useState(pathname);
  if (notificationPath !== pathname) {
    setNotificationPath(pathname);
    setNotificationsOpen(false);
  }

  // Refresh notifications when opening the panel.
  const toggleNotifications = () => {
    const willOpen = !notificationsOpen;

    setNotificationsOpen(willOpen);

    if (willOpen) {
      fetchNotifications();
    }
  };

  // Close notifications with Escape.
  useEffect(() => {
    if (!notificationsOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [notificationsOpen]);

  // Mark one notification as read.
  const markAsRead = async (notificationId: string | number) => {
    const authorization = getAuthorization();

    if (!authorization || markingNotificationId) {
      return;
    }

    setMarkingNotificationId(String(notificationId));

    try {
      const response = await fetch(
        `/api/auth/notifications/${encodeURIComponent(String(notificationId))}/read`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            Authorization: authorization,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          data?.message || "Failed to mark notification as read."
        );
      }

      // Update the interface immediately after a successful API response.
      setNotifications((previous) =>
        previous.map((notification) =>
          String(notification.id) === String(notificationId)
            ? { ...notification, unread: false }
            : notification
        )
      );
    } catch (error) {
      console.error("Mark notification as read error:", error);

      setNotificationsError(
        error instanceof Error
          ? error.message
          : "Failed to mark notification as read."
      );
    } finally {
      setMarkingNotificationId(null);
    }
  };

  // Mark all notifications as read.
  const markAllAsRead = async () => {
    const authorization = getAuthorization();

    if (!authorization || markingAllRead || unreadCount === 0) {
      return;
    }

    setMarkingAllRead(true);
    setNotificationsError("");

    try {
      const response = await fetch("/api/auth/notifications/read-all", {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          Authorization: authorization,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          data?.message || "Failed to mark all notifications as read."
        );
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          unread: false,
        }))
      );
    } catch (error) {
      console.error("Mark all notifications as read error:", error);

      setNotificationsError(
        error instanceof Error
          ? error.message
          : "Failed to mark all notifications as read."
      );
    } finally {
      setMarkingAllRead(false);
    }
  };

  // Logout.
  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);

    const token = localStorage.getItem("adminToken");

    try {
      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminRefreshToken");
      localStorage.removeItem("adminData");

      router.replace("/");
    }
  };

  return (
    <>
      <SessionExpiryGuard />

      <div className="flex h-screen overflow-hidden bg-slate-50 font-[family-name:var(--font-sora)]">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-6">
            <Link href="/dashboard" className="flex items-center gap-3">
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md shadow-sm">
                <Image
                  src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                  alt="Krownbraids"
                  width={32}
                  height={32}
                  className="h-full w-full object-cover"
                />
              </span>

              <span className="text-[15px] font-semibold tracking-tight text-slate-900">
                Krownbraids
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="text-slate-400 transition-colors hover:text-slate-900 lg:hidden"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
            <p className="mb-4 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Menu
            </p>

            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors ${
                    active
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active ? "text-blue-600" : "text-slate-400"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Logout */}
          <div className="border-t border-slate-200 p-4">
            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutLoading}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            >
              {logoutLoading ? (
                <svg
                  className="h-[18px] w-[18px] animate-spin"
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
              ) : (
                <ArrowRightOnRectangleIcon className="h-[18px] w-[18px]" />
              )}

              {logoutLoading ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Header */}
          <header className="relative z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="text-slate-500 transition-colors hover:text-slate-900 lg:hidden"
              >
                <Bars3Icon className="h-6 w-6" />
              </button>

              <div className="hidden sm:block">
                <p className="text-[13px] font-semibold text-slate-800">
                  {title || "Dashboard"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-6">
              {/* Clock */}
              <div className="hidden items-center gap-2 text-[13px] text-slate-500 sm:flex">
                <ClockIcon className="h-4 w-4 text-slate-400" />
                {currentTime}
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleNotifications}
                  aria-label={`Notifications${
                    unreadCount > 0 ? `, ${unreadCount} unread` : ""
                  }`}
                  aria-expanded={notificationsOpen}
                  aria-haspopup="true"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  <BellIcon className="h-5 w-5" />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white ring-2 ring-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close notifications"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setNotificationsOpen(false)}
                    />

                    <section
                      aria-label="Notifications panel"
                      className="absolute right-0 top-12 z-50 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
                    >
                      {/* Notification Header */}
                      <div className="flex items-center justify-between border-b border-slate-100 p-4">
                        <div>
                          <h2 className="text-[14px] font-semibold text-slate-900">
                            Notifications
                          </h2>

                          <p className="mt-0.5 text-[12px] text-slate-500">
                            {unreadCount} unread{" "}
                            {unreadCount === 1
                              ? "notification"
                              : "notifications"}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={fetchNotifications}
                            disabled={notificationsLoading}
                            aria-label="Refresh notifications"
                            title="Refresh notifications"
                            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                          >
                            <ArrowPathIcon
                              className={`h-4 w-4 ${
                                notificationsLoading ? "animate-spin" : ""
                              }`}
                            />
                          </button>

                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={markAllAsRead}
                              disabled={markingAllRead}
                              className="text-[12px] font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline disabled:opacity-50"
                            >
                              {markingAllRead ? "Updating..." : "Mark all read"}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Notification Error */}
                      {notificationsError && (
                        <div
                          role="alert"
                          className="border-b border-red-100 bg-red-50 px-4 py-3"
                        >
                          <p className="text-[12px] text-red-700">
                            {notificationsError}
                          </p>

                          <button
                            type="button"
                            onClick={fetchNotifications}
                            className="mt-1 text-[11px] font-semibold text-red-700 underline"
                          >
                            Try again
                          </button>
                        </div>
                      )}

                      {/* Notification List */}
                      <div className="max-h-[360px] overflow-y-auto">
                        {notificationsLoading && notifications.length === 0 ? (
                          <div className="flex flex-col items-center px-6 py-10 text-center">
                            <ArrowPathIcon className="mb-3 h-6 w-6 animate-spin text-blue-600" />
                            <p className="text-[13px] font-medium text-slate-600">
                              Loading notifications...
                            </p>
                          </div>
                        ) : notifications.length === 0 ? (
                          <div className="flex flex-col items-center px-6 py-10 text-center">
                            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                              <BellIcon className="h-6 w-6 text-slate-400" />
                            </span>

                            <p className="text-[13px] font-semibold text-slate-900">
                              You&apos;re all caught up
                            </p>

                            <p className="mt-1 text-[12px] text-slate-500">
                              New notifications will appear here.
                            </p>
                          </div>
                        ) : (
                          notifications.map((notification) => (
                            <button
                              type="button"
                              key={notification.id}
                              onClick={() => {
                                if (notification.unread) {
                                  markAsRead(notification.id);
                                }
                              }}
                              disabled={
                                markingNotificationId ===
                                String(notification.id)
                              }
                              className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition-colors last:border-0 hover:bg-slate-50 disabled:opacity-60 ${
                                notification.unread
                                  ? "bg-blue-50/40"
                                  : "bg-white"
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  notification.unread
                                    ? "bg-blue-600"
                                    : "bg-transparent"
                                }`}
                                aria-hidden="true"
                              />

                              <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-semibold text-slate-900">
                                  {notification.title}
                                </span>

                                <span className="mt-1 block text-[12px] leading-5 text-slate-600">
                                  {notification.message}
                                </span>

                                <span className="mt-2 block text-[11px] text-slate-400">
                                  {notification.time}
                                </span>
                              </span>

                              {markingNotificationId ===
                                String(notification.id) && (
                                <ArrowPathIcon className="mt-1 h-4 w-4 shrink-0 animate-spin text-blue-600" />
                              )}
                            </button>
                          ))
                        )}
                      </div>

                      {/* Notification Footer */}
                      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                        <p className="text-center text-[11px] text-slate-500">
                          Showing {notifications.length}{" "}
                          {notifications.length === 1
                            ? "notification"
                            : "notifications"}
                        </p>
                      </div>
                    </section>
                  </>
                )}
              </div>

              {/* Admin Profile */}
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-3 sm:pr-4">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                  {adminName.charAt(0).toUpperCase()}
                </div>

                <span className="max-w-[110px] truncate text-[13px] font-semibold text-slate-800 sm:max-w-none">
                  {adminName}
                </span>
              </div>
            </div>
          </header>

          {/* Scrollable Page Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl space-y-6">
              {(title || description || action) && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {title && (
                      <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">
                        {title}
                      </h1>
                    )}

                    {description && (
                      <p className="mt-1 text-[14px] text-slate-500">
                        {description}
                      </p>
                    )}
                  </div>

                  {action && <div>{action}</div>}
                </div>
              )}

              {children}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
