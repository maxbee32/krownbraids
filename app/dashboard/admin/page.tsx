
"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import {
  UserIcon,
  EnvelopeIcon,
  KeyIcon,
  ShieldCheckIcon,
  BellIcon,
  GlobeAltIcon,
  MoonIcon,
  SunIcon,
  ComputerDesktopIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CurrencyPoundIcon,
  ClockIcon,
  TrashIcon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
  LockClosedIcon,
  DevicePhoneMobileIcon,
  FingerPrintIcon,
  InformationCircleIcon,
  CheckIcon,
  EyeIcon,
  EyeSlashIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";

type AlertState = {
  type: "success" | "error" | "info";
  message: string;
} | null;

type AdminForm = {
  fullName: string;
  email: string;
  phoneNumber: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type TabId = "profile" | "security" | "preferences" | "notifications";

const emptyForm: AdminForm = {
  fullName: "",
  email: "",
  phoneNumber: "",
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const tabs: {
  id: TabId;
  label: string;
  description: string;
  icon: typeof UserIcon;
}[] = [
  {
    id: "profile",
    label: "Profile",
    description: "Personal information and account details",
    icon: UserIcon,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and account protection",
    icon: ShieldCheckIcon,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Regional and display preferences",
    icon: ComputerDesktopIcon,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Manage your notification preferences",
    icon: BellIcon,
  },
];

const notificationOptions = [
  {
    id: "bookings",
    label: "New bookings",
    description: "Receive updates when a customer makes a booking.",
    icon: ClockIcon,
  },
  {
    id: "salons",
    label: "Salon registrations",
    description: "Receive updates when a salon joins Krownbraids.",
    icon: SparklesIcon,
  },
  {
    id: "payments",
    label: "Payment confirmations",
    description: "Receive updates when payments are completed.",
    icon: CurrencyPoundIcon,
  },
  {
    id: "suppliers",
    label: "Supplier updates",
    description: "Receive updates about supplier activity.",
    icon: DevicePhoneMobileIcon,
  },
  {
    id: "system",
    label: "System alerts",
    description: "Receive important platform and security notifications.",
    icon: ShieldCheckIcon,
  },
];

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[13px] text-slate-800 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const labelClass =
  "mb-2 block text-[12px] font-semibold text-slate-600";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-50";

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">
            {eyebrow}
          </p>
        )}

        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          {title}
        </h2>

        {description && (
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-slate-500">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function SettingRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof GlobeAltIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-600">
          <Icon className="h-[18px] w-[18px]" />
        </div>

        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-slate-900">{title}</p>
          <p className="mt-1 max-w-md text-[12px] leading-5 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="w-full min-w-0 sm:w-64 sm:shrink-0">{children}</div>
    </div>
  );
}

function FormField({
  label,
  id,
  children,
  hint,
}: {
  label: string;
  id: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1.5 text-[11px] leading-5 text-slate-400">{hint}</p>
      )}
    </div>
  );
}

function Toggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 ${
        enabled ? "bg-indigo-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

interface AdminProfile {
  fullName?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
}

export default function AdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [adminData, setAdminData] = useState<AdminProfile>({});
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  const [isEditing, setIsEditing] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);

  const [formData, setFormData] = useState<AdminForm>(emptyForm);
  const [originalFormData, setOriginalFormData] =
    useState<AdminForm>(emptyForm);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    bookings: true,
    salons: true,
    payments: true,
    suppliers: true,
    system: true,
  });

  const [region, setRegion] = useState("uk");
  const [currency, setCurrency] = useState("gbp");
  const [timezone, setTimezone] = useState("Europe/London");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const showAlert = (
    type: NonNullable<AlertState>["type"],
    message: string
  ) => {
    setAlert({ type, message });
    window.setTimeout(() => setAlert(null), 5000);
  };

  const applyProfileData = (data: AdminProfile) => {
    setAdminData(data);

    const nextForm: AdminForm = {
      fullName: data.fullName || data.name || "Admin User",
      email: data.email || "admin@krownbraids.com",
      phoneNumber: data.phoneNumber || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    };

    setFormData(nextForm);
    setOriginalFormData(nextForm);
  };

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/auth/profile", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminRefreshToken");
        localStorage.removeItem("adminData");
        router.push("/");
        return;
      }

      if (response.ok) {
        const data = await response.json();
        applyProfileData(data);
        localStorage.setItem("adminData", JSON.stringify(data));
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const pending = window.setTimeout(() => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        setLoading(false);
        return;
      }

      const storedData = localStorage.getItem("adminData");

      if (storedData) {
        try {
          applyProfileData(JSON.parse(storedData));
        } catch (error) {
          console.error("Error parsing admin data:", error);
        }
      }

      void fetchProfile();

      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, 0);
    return () => window.clearTimeout(pending);
  }, [router]);

  const validatePassword = (password: string) => {
    const errors: string[] = [];

    if (password.length < 8) errors.push("at least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("one uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("one lowercase letter");
    if (!/[0-9]/.test(password)) errors.push("one number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("one special character");
    }

    return errors;
  };

  const handleEditClick = () => {
    setOriginalFormData({ ...formData });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setFormData({ ...originalFormData });
    setIsEditing(false);
  };

  const handleUpdateProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const hasChanges =
      formData.fullName.trim() !== originalFormData.fullName.trim() ||
      formData.phoneNumber.trim() !== originalFormData.phoneNumber.trim();

    if (!formData.fullName.trim()) {
      showAlert("error", "Please enter your full name.");
      return;
    }

    if (!hasChanges) {
      showAlert("info", "No changes to save.");
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          phoneNumber: formData.phoneNumber.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!data) {
        showAlert("error", "Server error. Please try again.");
        return;
      }

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminRefreshToken");
        localStorage.removeItem("adminData");
        router.push("/");
        return;
      }

      if (response.ok) {
        const updatedData = {
          ...adminData,
          fullName: formData.fullName.trim(),
          phoneNumber: formData.phoneNumber.trim(),
        };

        localStorage.setItem("adminData", JSON.stringify(updatedData));
        setAdminData(updatedData);
        setOriginalFormData({ ...formData });
        setIsEditing(false);

        showAlert("success", data.message || "Profile updated successfully.");
      } else {
        showAlert("error", data.message || "Failed to update profile.");
      }
    } catch (error) {
      console.error("Update profile error:", error);

      showAlert(
        "error",
        error instanceof Error && error.message === "Failed to fetch"
          ? "Cannot connect to server. Please check your connection."
          : "An unexpected error occurred. Please try again."
      );
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      showAlert("error", "New passwords do not match.");
      return;
    }

    const passwordErrors = validatePassword(formData.newPassword);

    if (passwordErrors.length > 0) {
      showAlert(
        "error",
        `Password must contain: ${passwordErrors.join(", ")}.`
      );
      return;
    }

    setChangePasswordLoading(true);
    setAlert(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          oldPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!data) {
        showAlert("error", "Server error. Please try again later.");
        return;
      }

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminRefreshToken");
        localStorage.removeItem("adminData");
        router.push("/");
        return;
      }

      if (response.ok) {
        setFormData((current) => ({
          ...current,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));

        showAlert("success", data.message || "Password changed successfully.");
      } else {
        showAlert(
          "error",
          data.message || data.error || "Failed to change password."
        );
      }
    } catch (error) {
      console.error("Change password error:", error);

      showAlert(
        "error",
        error instanceof Error && error.message === "Failed to fetch"
          ? "Cannot connect to server. Please check your network connection."
          : "An unexpected error occurred. Please try again."
      );
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);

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
    } finally {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminRefreshToken");
      localStorage.removeItem("adminData");
      router.push("/");
    }
  };

  const displayName =
    adminData.fullName || adminData.name || "Admin User";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0])
    .join("")
    .toUpperCase();

  const activeTabInfo = tabs.find((tab) => tab.id === activeTab)!;
  const ActiveTabIcon = activeTabInfo.icon;

  const enabledNotificationCount = Object.values(notifications).filter(
    Boolean
  ).length;

  if (loading) {
    return (
      <DashboardLayout
        title="Admin Settings"
        description="Manage your administrator account and workspace preferences."
      >
        <div className="flex min-h-[55vh] w-full items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-indigo-600" />
            <p className="text-[13px] font-medium text-slate-500">
              Loading administrator settings...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Admin Settings"
      description="Manage your administrator profile, security and workspace preferences."
      action={
        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <ArrowRightOnRectangleIcon className="h-4 w-4" />
          {logoutLoading ? "Logging out..." : "Sign out"}
        </button>
      }
    >
      {/* FIX 1: Do not use min-h-screen inside the dashboard scroll container. */}
      <div className="w-full min-w-0 bg-slate-50/70">
        <div className="w-full min-w-0 space-y-5 p-1 sm:p-2">
          {/* Page introduction */}
          <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <ComputerDesktopIcon className="h-6 w-6" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-slate-900">
                    Account & workspace settings
                  </h1>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    ADMINISTRATOR
                  </span>
                </div>

                <p className="mt-1 max-w-2xl text-[12px] leading-5 text-slate-500">
                  Manage your account details, protect your access and
                  configure your Krownbraids workspace.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 sm:self-center">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-semibold text-slate-600">
                Account active
              </span>
            </div>
          </div>

          {/* Alert */}
          {alert && (
            <div
              role="status"
              className={`flex min-w-0 items-start gap-3 rounded-xl border p-4 ${
                alert.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : alert.type === "info"
                  ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {alert.type === "success" ? (
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
              ) : (
                <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0" />
              )}

              <span className="min-w-0 text-[13px] font-medium leading-5">
                {alert.message}
              </span>

              <button
                type="button"
                onClick={() => setAlert(null)}
                className="ml-auto shrink-0 rounded-lg p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* FIX 2: Start with one column, then add the sidebar at lg. */}
          <div className="grid w-full min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[285px_minmax(0,1fr)]">
            {/* Sidebar */}
            <aside className="w-full min-w-0 space-y-4">
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="h-20 bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600" />

                <div className="-mt-9 px-5 pb-5">
                  <div className="flex h-[66px] w-[66px] items-center justify-center rounded-2xl border-4 border-white bg-indigo-50 text-xl font-bold text-indigo-700 shadow-sm">
                    {initials || "A"}
                  </div>

                  <div className="mt-3 min-w-0">
                    <h2 className="truncate text-[15px] font-bold text-slate-900">
                      {displayName}
                    </h2>

                    <p className="mt-1 truncate text-[12px] text-slate-500">
                      {adminData.email || "admin@krownbraids.com"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700">
                        <ShieldCheckIcon className="h-3.5 w-3.5" />
                        Super Admin
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Navigation */}
              <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
                <div className="px-3 pb-3 pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Account management
                  </p>
                </div>

                <nav className="space-y-1" aria-label="Admin settings">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const selected = activeTab === tab.id;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        aria-current={selected ? "page" : undefined}
                        className={`group flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left transition-all ${
                          selected
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                            selected
                              ? "bg-white text-indigo-600 shadow-sm"
                              : "bg-slate-50 text-slate-400 group-hover:bg-white group-hover:text-slate-600"
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px]" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-bold">{tab.label}</p>
                          <p
                            className={`mt-0.5 text-[10px] leading-4 ${
                              selected ? "text-indigo-600/70" : "text-slate-400"
                            }`}
                          >
                            {tab.description}
                          </p>
                        </div>

                        <ChevronRightIcon
                          className={`h-4 w-4 shrink-0 transition ${
                            selected
                              ? "text-indigo-500"
                              : "text-slate-300 group-hover:text-slate-500"
                          }`}
                        />
                      </button>
                    );
                  })}
                </nav>
              </section>

              {/* Account status */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <LockClosedIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[12px] font-bold text-slate-800">
                      Account protection
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Security overview
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      Password protection
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600">
                      Enabled
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-full rounded-full bg-emerald-500" />
                  </div>

                  <p className="text-[10px] leading-5 text-slate-400">
                    Keep your password private and update it regularly.
                  </p>
                </div>
              </section>

              {/* Danger zone */}
              <section className="rounded-2xl border border-red-100 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-red-700">
                  <TrashIcon className="h-4 w-4" />
                  <h3 className="text-[12px] font-bold">Danger zone</h3>
                </div>

                <p className="mt-2 text-[11px] leading-5 text-slate-500">
                  Account deactivation is restricted. Contact your platform
                  owner if you need this action.
                </p>

                <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-[10px] font-semibold text-red-600">
                  <LockClosedIcon className="h-3 w-3" />
                  Deactivation restricted
                </div>
              </section>
            </aside>

            {/* FIX 3: Use section instead of nesting another main element. */}
            <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Panel header */}
              <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <ActiveTabIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-slate-900">
                      {activeTabInfo.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {activeTabInfo.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="min-w-0 p-5 sm:p-7">
                {/* PROFILE */}
                {activeTab === "profile" && (
                  <>
                    <SectionHeading
                      eyebrow="Your account"
                      title="Profile information"
                      description="Review and update the personal information associated with your administrator account."
                      action={
                        !isEditing ? (
                          <button
                            type="button"
                            onClick={handleEditClick}
                            className={secondaryButtonClass}
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                            Edit profile
                          </button>
                        ) : null
                      }
                    />

                    <form
                      onSubmit={handleUpdateProfile}
                      className="min-w-0 space-y-7"
                    >
                      <div className="grid min-w-0 gap-5 md:grid-cols-2">
                        <FormField label="Full name" id="fullName">
                          <div className="relative">
                            <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                              id="fullName"
                              type="text"
                              value={formData.fullName}
                              onChange={(event) =>
                                setFormData({
                                  ...formData,
                                  fullName: event.target.value,
                                })
                              }
                              disabled={!isEditing}
                              className={`${inputClass} pl-10`}
                              placeholder="Enter your full name"
                              required
                            />
                          </div>
                        </FormField>

                        <FormField
                          label="Email address"
                          id="email"
                          hint="Email changes are managed separately."
                        >
                          <div className="relative">
                            <EnvelopeIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                              id="email"
                              type="email"
                              value={formData.email}
                              disabled
                              className={`${inputClass} pl-10`}
                            />
                            <LockClosedIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
                          </div>
                        </FormField>

                        <FormField label="Phone number" id="phoneNumber">
                          <div className="relative">
                            <DevicePhoneMobileIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                              id="phoneNumber"
                              type="tel"
                              value={formData.phoneNumber}
                              onChange={(event) =>
                                setFormData({
                                  ...formData,
                                  phoneNumber: event.target.value,
                                })
                              }
                              disabled={!isEditing}
                              className={`${inputClass} pl-10`}
                              placeholder="Enter phone number"
                            />
                          </div>
                        </FormField>

                        <FormField label="Account role" id="role">
                          <div className="relative">
                            <ShieldCheckIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                              id="role"
                              value="Super Admin"
                              disabled
                              className={`${inputClass} pl-10`}
                            />
                            <LockClosedIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300" />
                          </div>
                        </FormField>
                      </div>

                      {isEditing && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
                          <button type="submit" className={primaryButtonClass}>
                            <CheckIcon className="h-4 w-4" />
                            Save changes
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className={secondaryButtonClass}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </form>

                    <div className="mt-8 border-t border-slate-100 pt-6">
                      <h3 className="mb-4 text-[13px] font-bold text-slate-900">
                        Account information
                      </h3>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Account status
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <p className="text-[12px] font-bold text-slate-800">
                              Active administrator
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Access level
                          </p>
                          <p className="mt-2 text-[12px] font-bold text-slate-800">
                            Full platform access
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* SECURITY */}
                {activeTab === "security" && (
                  <>
                    <SectionHeading
                      eyebrow="Account protection"
                      title="Security settings"
                      description="Manage your password and help keep your administrator account protected."
                    />

                    <div className="mb-7 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm">
                          <FingerPrintIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-[12px] font-bold text-indigo-900">
                            Keep your administrator account secure
                          </p>
                          <p className="mt-1 text-[11px] leading-5 text-indigo-800/75">
                            Use a unique password and never share your
                            administrator credentials with anyone.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                          <LockClosedIcon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-[12px] font-bold text-slate-800">
                            Password authentication
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            Your account uses password-based authentication.
                          </p>
                        </div>
                      </div>
                      <span className="w-fit rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                        Enabled
                      </span>
                    </div>

                    <form
                      onSubmit={handleChangePassword}
                      className="w-full max-w-xl space-y-5"
                    >
                      <FormField label="Current password" id="currentPassword">
                        <div className="relative">
                          <KeyIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="currentPassword"
                            type={showCurrentPassword ? "text" : "password"}
                            autoComplete="current-password"
                            value={formData.currentPassword}
                            onChange={(event) =>
                              setFormData({
                                ...formData,
                                currentPassword: event.target.value,
                              })
                            }
                            className={`${inputClass} pl-10 pr-11`}
                            placeholder="Enter your current password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword((value) => !value)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                            aria-label={
                              showCurrentPassword
                                ? "Hide current password"
                                : "Show current password"
                            }
                          >
                            {showCurrentPassword ? (
                              <EyeSlashIcon className="h-4 w-4" />
                            ) : (
                              <EyeIcon className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormField>

                      <FormField
                        label="New password"
                        id="newPassword"
                        hint="At least 8 characters, including uppercase, lowercase, a number and a special character."
                      >
                        <div className="relative">
                          <KeyIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="newPassword"
                            type={showNewPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={formData.newPassword}
                            onChange={(event) =>
                              setFormData({
                                ...formData,
                                newPassword: event.target.value,
                              })
                            }
                            className={`${inputClass} pl-10 pr-11`}
                            placeholder="Enter a new password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowNewPassword((value) => !value)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                            aria-label={
                              showNewPassword
                                ? "Hide new password"
                                : "Show new password"
                            }
                          >
                            {showNewPassword ? (
                              <EyeSlashIcon className="h-4 w-4" />
                            ) : (
                              <EyeIcon className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormField>

                      <FormField
                        label="Confirm new password"
                        id="confirmPassword"
                      >
                        <div className="relative">
                          <KeyIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={formData.confirmPassword}
                            onChange={(event) =>
                              setFormData({
                                ...formData,
                                confirmPassword: event.target.value,
                              })
                            }
                            className={`${inputClass} pl-10 pr-11`}
                            placeholder="Confirm your new password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((value) => !value)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                            aria-label={
                              showConfirmPassword
                                ? "Hide confirmation password"
                                : "Show confirmation password"
                            }
                          >
                            {showConfirmPassword ? (
                              <EyeSlashIcon className="h-4 w-4" />
                            ) : (
                              <EyeIcon className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormField>

                      <div className="border-t border-slate-100 pt-5">
                        <button
                          type="submit"
                          disabled={changePasswordLoading}
                          className={primaryButtonClass}
                        >
                          {changePasswordLoading ? (
                            <>
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                              Updating password...
                            </>
                          ) : (
                            <>
                              <ArrowPathIcon className="h-4 w-4" />
                              Update password
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </>
                )}

                {/* PREFERENCES */}
                {activeTab === "preferences" && (
                  <>
                    <SectionHeading
                      eyebrow="Workspace configuration"
                      title="Workspace preferences"
                      description="Choose how regional information, dates and the admin workspace are displayed."
                    />

                    <div className="divide-y divide-slate-100">
                      <SettingRow
                        icon={GlobeAltIcon}
                        title="Region"
                        description="Used for regional formats and location defaults."
                      >
                        <select
                          value={region}
                          onChange={(event) => setRegion(event.target.value)}
                          className={inputClass}
                        >
                          <option value="uk">United Kingdom</option>
                          <option value="us">United States</option>
                          <option value="gh">Ghana</option>
                        </select>
                      </SettingRow>

                      <SettingRow
                        icon={CurrencyPoundIcon}
                        title="Currency"
                        description="Preferred currency for displaying monetary values."
                      >
                        <select
                          value={currency}
                          onChange={(event) => setCurrency(event.target.value)}
                          className={inputClass}
                        >
                          <option value="gbp">GBP (£) — British Pound</option>
                          <option value="usd">USD ($) — US Dollar</option>
                          <option value="ghs">GHS (₵) — Ghanaian Cedi</option>
                        </select>
                      </SettingRow>

                      <SettingRow
                        icon={ClockIcon}
                        title="Timezone"
                        description="Timezone used when displaying dates and times."
                      >
                        <select
                          value={timezone}
                          onChange={(event) => setTimezone(event.target.value)}
                          className={inputClass}
                        >
                          <option value="Europe/London">London</option>
                          <option value="Africa/Accra">Accra</option>
                          <option value="America/New_York">New York</option>
                        </select>
                      </SettingRow>

                      <SettingRow
                        icon={ComputerDesktopIcon}
                        title="Appearance"
                        description="Choose the appearance of this admin workspace."
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setTheme("light")}
                            aria-pressed={theme === "light"}
                            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-[12px] font-semibold transition ${
                              theme === "light"
                                ? "border-indigo-200 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <SunIcon className="h-4 w-4" />
                            Light
                          </button>

                          <button
                            type="button"
                            onClick={() => setTheme("dark")}
                            aria-pressed={theme === "dark"}
                            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-[12px] font-semibold transition ${
                              theme === "dark"
                                ? "border-indigo-200 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <MoonIcon className="h-4 w-4" />
                            Dark
                          </button>
                        </div>
                      </SettingRow>
                    </div>

                    <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                      <div className="flex items-start gap-3">
                        <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                        <div>
                          <p className="text-[12px] font-bold text-blue-900">
                            Preferences are not yet persistent
                          </p>
                          <p className="mt-1 text-[11px] leading-5 text-blue-800/80">
                            These controls currently update this page&apos;s state
                            only. A preferences API and persistence flow are
                            needed to save and apply them across sessions.
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* NOTIFICATIONS */}
                {activeTab === "notifications" && (
                  <>
                    <SectionHeading
                      eyebrow="Communication"
                      title="Notification preferences"
                      description="Choose which types of updates you want enabled in this browser session."
                      action={
                        <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-600">
                          {enabledNotificationCount} of{" "}
                          {notificationOptions.length} enabled
                        </span>
                      }
                    />

                    <div className="divide-y divide-slate-100">
                      {notificationOptions.map((item) => {
                        const enabled = Boolean(notifications[item.id]);
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.id}
                            className="flex min-w-0 items-center justify-between gap-4 py-5 first:pt-0 last:pb-0"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                  enabled
                                    ? "bg-indigo-50 text-indigo-600"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                <Icon className="h-[18px] w-[18px]" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[13px] font-semibold text-slate-900">
                                  {item.label}
                                </p>
                                <p className="mt-1 text-[11px] leading-5 text-slate-500">
                                  {item.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              <span
                                className={`hidden text-[10px] font-semibold sm:block ${
                                  enabled
                                    ? "text-emerald-600"
                                    : "text-slate-400"
                                }`}
                              >
                                {enabled ? "Enabled" : "Disabled"}
                              </span>

                              <Toggle
                                enabled={enabled}
                                label={`${item.label} notifications`}
                                onChange={() =>
                                  setNotifications((current) => ({
                                    ...current,
                                    [item.id]: !current[item.id],
                                  }))
                                }
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                      <div className="flex items-start gap-3">
                        <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                        <div>
                          <p className="text-[12px] font-bold text-blue-900">
                            Notification preferences are session-only
                          </p>
                          <p className="mt-1 text-[11px] leading-5 text-blue-800/80">
                            Your selections currently remain in page state.
                            Connect these controls to a notification settings
                            endpoint to persist them across sessions.
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="flex flex-col justify-between gap-2 px-1 py-2 sm:flex-row sm:items-center">
            <p className="text-[10px] text-slate-400">
              Krownbraids Administration · Account settings
            </p>
            <p className="text-[10px] text-slate-400">
              Manage your account securely.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
