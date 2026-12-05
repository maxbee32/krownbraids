"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ElementType, ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";

import {
  ArrowLeftIcon,
  EnvelopeIcon,
  PhoneIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  ClockIcon,
  CalendarDaysIcon,
  PencilSquareIcon,
  PowerIcon,
  KeyIcon,
  BuildingOfficeIcon,
  ClipboardDocumentListIcon,
  InformationCircleIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CheckIcon,
  UserIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";

type AdminRole = "SUPER_ADMIN" | "ADMIN" | "MANAGER";
type AdminStatus = "ACTIVE" | "INACTIVE" | "PENDING";

interface Admin {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: AdminRole;
  status: AdminStatus;
  createdAt: string;
  lastLogin: string;
  lastLoginLocation: string;
  invitedBy: string;
  emailVerified: boolean;
}

interface Activity {
  id: number;
  title: string;
  description: string;
  date: string;
  type: "security" | "account" | "role" | "system";
}

interface EditForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const ROLE_DETAILS: Record<
  AdminRole,
  { label: string; description: string; permissions: string[] }
> = {
  SUPER_ADMIN: {
    label: "Super Administrator",
    description: "Full platform administration access.",
    permissions: [
      "Manage administrators",
      "Manage platform users",
      "Manage salons and businesses",
      "Manage bookings and services",
      "Manage payments and transactions",
      "Access system settings",
      "View platform reports",
    ],
  },
  ADMIN: {
    label: "Administrator",
    description: "General platform administration access.",
    permissions: [
      "Manage platform users",
      "Manage salons and businesses",
      "Manage bookings and services",
      "View payments and transactions",
      "View platform reports",
    ],
  },
  MANAGER: {
    label: "Manager",
    description: "Restricted operational management access.",
    permissions: [
      "View platform users",
      "View salons and businesses",
      "Manage assigned operational tasks",
      "View booking information",
    ],
  },
};

const statusStyles: Record<AdminStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-500/20",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

const roleStyles: Record<AdminRole, string> = {
  SUPER_ADMIN: "bg-violet-50 text-violet-700",
  ADMIN: "bg-blue-50 text-blue-700",
  MANAGER: "bg-indigo-50 text-indigo-700",
};

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
}

function getErrorMessage(data: unknown, fallback: string): string {
  if (typeof data === "string" && data.trim()) return data;

  if (data && typeof data === "object") {
    const result = data as Record<string, unknown>;

    if (typeof result.message === "string") return result.message;
    if (typeof result.error === "string") return result.error;
  }

  return fallback;
}

function getRole(value: unknown): AdminRole {
  const role = String(value ?? "ADMIN").toUpperCase();

  if (role.includes("SUPER_ADMIN")) return "SUPER_ADMIN";
  if (role.includes("MANAGER")) return "MANAGER";

  return "ADMIN";
}

function getStatus(value: unknown): AdminStatus {
  const status = String(value ?? "ACTIVE").toUpperCase();

  if (status === "INACTIVE" || status === "DISABLED") return "INACTIVE";
  if (status === "PENDING") return "PENDING";

  return "ACTIVE";
}

function formatDate(value: unknown): string {
  if (!value) return "Not available";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value: unknown): string {
  if (!value) return "Not available";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Converts the backend administrator response into the shape
 * expected by this page.
 *
 * Adjust the field aliases here if your Spring Boot DTO uses
 * different property names.
 */
function mapAdmin(raw: Record<string, unknown>): Admin {
  const fullName = String(
    raw.fullName ?? raw.name ?? raw.username ?? ""
  ).trim();

  const nameParts = fullName.split(/\s+/).filter(Boolean);

  const firstName = String(
    raw.firstName ?? nameParts[0] ?? ""
  );

  const lastName = String(
    raw.lastName ?? nameParts.slice(1).join(" ") ?? ""
  );

  const createdAt =
    raw.createdAt ??
    raw.createdDate ??
    raw.registrationDate ??
    raw.dateCreated;

  const lastLogin =
    raw.lastLogin ??
    raw.lastLoginAt ??
    raw.lastLoginDate;

  return {
    id: Number(raw.id),
    firstName,
    lastName,
    email: String(raw.email ?? ""),
    phone: String(
      raw.phoneNumber ?? raw.phone ?? raw.mobileNumber ?? ""
    ),
    role: getRole(raw.role ?? raw.userRole ?? raw.authority),
    status: getStatus(raw.status ?? raw.accountStatus),
    createdAt: formatDate(createdAt),
    lastLogin: formatDateTime(lastLogin),
    lastLoginLocation: String(
      raw.lastLoginLocation ?? "Not available"
    ),
    invitedBy: String(
      raw.invitedBy ?? raw.createdBy ?? "Not available"
    ),
    emailVerified: Boolean(
      raw.emailVerified ?? raw.isEmailVerified ?? false
    ),
  };
}

function extractAdminList(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data as Record<string, unknown>[];
  }

  if (data && typeof data === "object") {
    const result = data as Record<string, unknown>;

    if (Array.isArray(result.data)) {
      return result.data as Record<string, unknown>[];
    }

    if (Array.isArray(result.users)) {
      return result.users as Record<string, unknown>[];
    }

    if (Array.isArray(result.admins)) {
      return result.admins as Record<string, unknown>[];
    }

    if (Array.isArray(result.content)) {
      return result.content as Record<string, unknown>[];
    }
  }

  return [];
}

export default function AdminDetailsPage() {
  const params = useParams<{ id: string }>();
  const adminId = Number(params.id);

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [activities] = useState<Activity[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [activeTab, setActiveTab] = useState<
    "overview" | "permissions" | "activity"
  >("overview");

  const [editing, setEditing] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<
    "success" | "error" | "info"
  >("info");

  const [editForm, setEditForm] = useState<EditForm>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const fullName = admin
    ? `${admin.firstName} ${admin.lastName}`.trim()
    : "";

  const initials = admin
    ? `${admin.firstName.charAt(0)}${admin.lastName.charAt(0)}`.toUpperCase()
    : "";

  const currentRole = admin ? ROLE_DETAILS[admin.role] : null;

  const showFeedback = (
    message: string,
    type: "success" | "error" | "info" = "info"
  ) => {
    setFeedback(message);
    setFeedbackType(type);
  };

  const loadAdmin = useCallback(async () => {
    if (!Number.isFinite(adminId) || adminId <= 0) {
      setLoadError("Invalid administrator ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch("/api/auth/add-admin", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            responseData,
            "Unable to load administrator accounts."
          )
        );
      }

      const administrators = extractAdminList(responseData);

      const matchingAdmin = administrators.find(
        (item) => Number(item.id) === adminId
      );

      if (!matchingAdmin) {
        setAdmin(null);
        setLoadError("The requested administrator could not be found.");
        return;
      }

      const mappedAdmin = mapAdmin(matchingAdmin);

      setAdmin(mappedAdmin);

      setEditForm({
        firstName: mappedAdmin.firstName,
        lastName: mappedAdmin.lastName,
        email: mappedAdmin.email,
        phone: mappedAdmin.phone,
      });
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading the administrator."
      );
    } finally {
      setLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    const pending = window.setTimeout(loadAdmin, 0);
    return () => window.clearTimeout(pending);
  }, [loadAdmin]);

  const handleEdit = () => {
    if (!admin) return;

    setEditForm({
      firstName: admin.firstName,
      lastName: admin.lastName,
      email: admin.email,
      phone: admin.phone,
    });

    setEditing(true);
    setFeedback("");
  };

  const handleSaveProfile = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!admin) return;

    const firstName = editForm.firstName.trim();
    const lastName = editForm.lastName.trim();
    const email = editForm.email.trim().toLowerCase();
    const phone = editForm.phone.trim();

    if (!firstName || !lastName || !email) {
      showFeedback(
        "First name, last name and email are required.",
        "error"
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback("Please enter a valid email address.", "error");
      return;
    }

    setSaving(true);
    setFeedback("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `/api/auth/add-admin/${admin.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            fullName: `${firstName} ${lastName}`,
            email,
            phoneNumber: phone,
          }),
        }
      );

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            responseData,
            "Unable to update administrator profile."
          )
        );
      }

      setAdmin((previous) =>
        previous
          ? {
              ...previous,
              firstName,
              lastName,
              email,
              phone,
            }
          : previous
      );

      setEditing(false);

      showFeedback(
        "Administrator profile updated successfully.",
        "success"
      );

      // Refresh from the backend to keep the displayed record current.
      await loadAdmin();
    } catch (error) {
      showFeedback(
        error instanceof Error
          ? error.message
          : "Unable to update administrator profile.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async () => {
    if (!admin) return;

    const newStatus =
      admin.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    setSaving(true);
    setFeedback("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `/api/auth/add-admin/${admin.id}?status=${newStatus}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            responseData,
            `Unable to ${newStatus === "ACTIVE" ? "activate" : "deactivate"} this administrator.`
          )
        );
      }

      setAdmin((previous) =>
        previous
          ? {
              ...previous,
              status: newStatus,
            }
          : previous
      );

      setShowStatusDialog(false);

      showFeedback(
        `Administrator account ${newStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`,
        "success"
      );

      await loadAdmin();
    } catch (error) {
      showFeedback(
        error instanceof Error
          ? error.message
          : "Unable to update administrator status.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChangeNotice = () => {
    setShowRoleDialog(false);

    showFeedback(
      "Role updates are not connected yet. Your backend needs a role-update endpoint before this action can be enabled.",
      "info"
    );
  };

  const metricLastLogin = useMemo(() => {
    if (!admin?.lastLogin || admin.lastLogin === "Not available") {
      return {
        value: "Not available",
        description: "No login information returned",
      };
    }

    return {
      value: admin.lastLogin,
      description: "Last recorded login",
    };
  }, [admin]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 p-6">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading administrator details...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (loadError || !admin || !currentRole) {
    return (
      <DashboardLayout>
        <div className="min-h-[70vh] bg-slate-50 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-3xl">
            <Link
              href="/dashboard/admins"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to administrators
            </Link>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
                <ExclamationTriangleIcon className="h-7 w-7 text-rose-600" />
              </div>

              <h1 className="mt-4 text-xl font-bold text-slate-900">
                Unable to load administrator
              </h1>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {loadError || "The requested administrator could not be found."}
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  onClick={loadAdmin}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <ArrowLeftIcon className="h-4 w-4 rotate-180" />
                  Try Again
                </button>

                <Link
                  href="/dashboard/admins"
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Return to Admin Management
                </Link>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Breadcrumb */}
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <Link href="/dashboard" className="hover:text-blue-600">
                Dashboard
              </Link>
              <span>/</span>
              <Link
                href="/dashboard/admins"
                className="hover:text-blue-600"
              >
                Admin Management
              </Link>
              <span>/</span>
              <span className="font-medium text-slate-700">
                Administrator Details
              </span>
            </div>

            <Link
              href="/dashboard/admins"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to administrators
            </Link>
          </div>

          {/* Profile header */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="h-2 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500" />

            <div className="p-5 sm:p-7">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-700 ring-1 ring-blue-100">
                    {initials || <UserIcon className="h-9 w-9" />}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {fullName || "Unnamed Administrator"}
                      </h1>

                      {admin.emailVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                          <CheckCircleIcon className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      Administrator ID: #{admin.id}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${roleStyles[admin.role]}`}
                      >
                        {currentRole.label}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[admin.status]}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            admin.status === "ACTIVE"
                              ? "bg-emerald-500"
                              : admin.status === "PENDING"
                                ? "bg-amber-500"
                                : "bg-slate-400"
                          }`}
                        />
                        {admin.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleEdit}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <PencilSquareIcon className="h-4 w-4" />
                    Edit Profile
                  </button>

                  <button
                    onClick={() => setShowRoleDialog(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <ShieldCheckIcon className="h-4 w-4" />
                    Change Role
                  </button>

                  <button
                    onClick={() => setShowStatusDialog(true)}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                      admin.status === "ACTIVE"
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    <PowerIcon className="h-4 w-4" />
                    {admin.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Feedback */}
          {feedback && (
            <div
              className={`flex items-start justify-between gap-3 rounded-lg border p-4 ${
                feedbackType === "success"
                  ? "border-emerald-200 bg-emerald-50"
                  : feedbackType === "error"
                    ? "border-rose-200 bg-rose-50"
                    : "border-blue-200 bg-blue-50"
              }`}
            >
              <div className="flex items-start gap-2">
                {feedbackType === "success" ? (
                  <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : feedbackType === "error" ? (
                  <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-rose-600" />
                ) : (
                  <InformationCircleIcon className="h-5 w-5 shrink-0 text-blue-600" />
                )}

                <p
                  className={`text-sm ${
                    feedbackType === "success"
                      ? "text-emerald-800"
                      : feedbackType === "error"
                        ? "text-rose-800"
                        : "text-blue-800"
                  }`}
                >
                  {feedback}
                </p>
              </div>

              <button
                onClick={() => setFeedback("")}
                className="text-slate-500 hover:text-slate-700"
                aria-label="Dismiss message"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          )}

          {/* Account metrics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Account Status"
              value={admin.status}
              description="Current account state"
              icon={CheckCircleIcon}
              iconStyle="bg-emerald-50 text-emerald-600"
            />

            <MetricCard
              label="Assigned Role"
              value={currentRole.label}
              description="Administrator access level"
              icon={ShieldCheckIcon}
              iconStyle="bg-blue-50 text-blue-600"
            />

            <MetricCard
              label="Account Created"
              value={admin.createdAt}
              description="Registration date"
              icon={CalendarDaysIcon}
              iconStyle="bg-indigo-50 text-indigo-600"
            />

            <MetricCard
              label="Last Login"
              value={metricLastLogin.value}
              description={metricLastLogin.description}
              icon={ClockIcon}
              iconStyle="bg-amber-50 text-amber-600"
            />
          </div>

          {/* Tabs */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4">
              <TabButton
                active={activeTab === "overview"}
                onClick={() => setActiveTab("overview")}
                icon={UserIcon}
              >
                Overview
              </TabButton>

              <TabButton
                active={activeTab === "permissions"}
                onClick={() => setActiveTab("permissions")}
                icon={ShieldCheckIcon}
              >
                Permissions
              </TabButton>

              <TabButton
                active={activeTab === "activity"}
                onClick={() => setActiveTab("activity")}
                icon={ClipboardDocumentListIcon}
              >
                Activity History
              </TabButton>
            </div>

            <div className="p-5 sm:p-6">

              {/* Overview */}
              {activeTab === "overview" && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Personal Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Administrator identity and contact details.
                    </p>

                    {editing ? (
                      <form
                        onSubmit={handleSaveProfile}
                        className="mt-5 space-y-4"
                      >
                        <EditField
                          label="First Name"
                          value={editForm.firstName}
                          onChange={(value) =>
                            setEditForm((previous) => ({
                              ...previous,
                              firstName: value,
                            }))
                          }
                        />

                        <EditField
                          label="Last Name"
                          value={editForm.lastName}
                          onChange={(value) =>
                            setEditForm((previous) => ({
                              ...previous,
                              lastName: value,
                            }))
                          }
                        />

                        <EditField
                          label="Email Address"
                          type="email"
                          value={editForm.email}
                          onChange={(value) =>
                            setEditForm((previous) => ({
                              ...previous,
                              email: value,
                            }))
                          }
                        />

                        <EditField
                          label="Phone Number"
                          value={editForm.phone}
                          onChange={(value) =>
                            setEditForm((previous) => ({
                              ...previous,
                              phone: value,
                            }))
                          }
                        />

                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {saving ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditing(false)}
                            disabled={saving}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="mt-5 divide-y divide-slate-100">
                        <InfoRow
                          icon={UserIcon}
                          label="Full Name"
                          value={fullName || "Not provided"}
                        />

                        <InfoRow
                          icon={EnvelopeIcon}
                          label="Email Address"
                          value={admin.email || "Not provided"}
                        />

                        <InfoRow
                          icon={PhoneIcon}
                          label="Phone Number"
                          value={admin.phone || "Not provided"}
                        />

                        <InfoRow
                          icon={BuildingOfficeIcon}
                          label="Account Created By"
                          value={admin.invitedBy}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Account Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Account registration and authentication information.
                    </p>

                    <div className="mt-5 divide-y divide-slate-100">
                      <InfoRow
                        icon={KeyIcon}
                        label="Administrator ID"
                        value={`#${admin.id}`}
                      />

                      <InfoRow
                        icon={CalendarDaysIcon}
                        label="Registration Date"
                        value={admin.createdAt}
                      />

                      <InfoRow
                        icon={ClockIcon}
                        label="Last Login"
                        value={admin.lastLogin}
                      />

                      <InfoRow
                        icon={CheckCircleIcon}
                        label="Email Verification"
                        value={
                          admin.emailVerified ? "Verified" : "Unverified"
                        }
                      />

                      <InfoRow
                        icon={BuildingOfficeIcon}
                        label="Last Login Location"
                        value={admin.lastLoginLocation}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Permissions */}
              {activeTab === "permissions" && (
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Assigned Permissions
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Permissions associated with this administrator&apos;s role.
                      </p>
                    </div>

                    <button
                      onClick={() => setShowRoleDialog(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                      Change Role
                    </button>
                  </div>

                  <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                        <ShieldCheckIcon className="h-5 w-5 text-blue-600" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {currentRole.label}
                        </p>

                        <p className="text-xs text-slate-500">
                          {currentRole.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {currentRole.permissions.map((permission) => (
                      <div
                        key={permission}
                        className="flex items-center gap-3 rounded-lg border border-slate-200 p-4"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                          <CheckIcon className="h-4 w-4 text-emerald-600" />
                        </div>

                        <span className="text-sm font-medium text-slate-700">
                          {permission}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4">
                    <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                    <p className="text-sm leading-5 text-amber-800">
                      This is an informational permission overview. Actual
                      access must be enforced by your Spring Security backend.
                    </p>
                  </div>
                </div>
              )}

              {/* Activity */}
              {activeTab === "activity" && (
                <div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Activity History
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Recorded events associated with this administrator.
                      </p>
                    </div>

                    <span className="text-xs text-slate-500">
                      {activities.length} recorded events
                    </span>
                  </div>

                  {activities.length === 0 ? (
                    <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white ring-1 ring-slate-200">
                        <ClipboardDocumentListIcon className="h-6 w-6 text-slate-400" />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-slate-800">
                        No activity records available
                      </h3>

                      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                        Activity history will appear here when your backend
                        provides an administrator audit-log endpoint.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-6">
                      {activities.map((activity, index) => (
                        <div
                          key={activity.id}
                          className="relative flex gap-4 pb-7 last:pb-0"
                        >
                          {index !== activities.length - 1 && (
                            <div className="absolute bottom-0 left-[15px] top-8 w-px bg-slate-200" />
                          )}

                          <div
                            className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              activity.type === "security"
                                ? "bg-emerald-50 text-emerald-600"
                                : activity.type === "role"
                                  ? "bg-violet-50 text-violet-600"
                                  : activity.type === "account"
                                    ? "bg-blue-50 text-blue-600"
                                    : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {activity.type === "security" ? (
                              <CheckCircleIcon className="h-4 w-4" />
                            ) : activity.type === "role" ? (
                              <ShieldCheckIcon className="h-4 w-4" />
                            ) : activity.type === "account" ? (
                              <PencilSquareIcon className="h-4 w-4" />
                            ) : (
                              <UserPlusIcon className="h-4 w-4" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                              <h3 className="text-sm font-semibold text-slate-900">
                                {activity.title}
                              </h3>

                              <span className="text-xs text-slate-400">
                                {activity.date}
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500">
                              {activity.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Change role dialog */}
      {showRoleDialog && (
        <Modal
          title="Change Administrator Role"
          description="Role changes are not yet connected to your backend."
          onClose={() => setShowRoleDialog(false)}
          icon={<ShieldCheckIcon className="h-5 w-5 text-blue-600" />}
        >
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2">
              <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Backend endpoint required
                </p>

                <p className="mt-1 text-sm leading-5 text-amber-800">
                  Your current API contract does not include a role-update
                  endpoint. The role cannot safely be changed from this page
                  until that endpoint is implemented.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">
              CURRENT ROLE
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {currentRole.label}
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleRoleChangeNotice}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {/* Status dialog */}
      {showStatusDialog && (
        <Modal
          title={
            admin.status === "ACTIVE"
              ? "Deactivate Administrator"
              : "Activate Administrator"
          }
          description={
            admin.status === "ACTIVE"
              ? "This administrator will no longer have active account access."
              : "This administrator account will be marked as active."
          }
          onClose={() => !saving && setShowStatusDialog(false)}
          icon={
            <ExclamationTriangleIcon className="h-5 w-5 text-amber-600" />
          }
        >
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-700">
              Administrator:{" "}
              <span className="font-semibold text-slate-900">
                {fullName}
              </span>
            </p>

            <p className="mt-1 text-sm text-slate-700">
              Current status:{" "}
              <span className="font-semibold">{admin.status}</span>
            </p>

            <p className="mt-1 text-sm text-slate-700">
              New status:{" "}
              <span className="font-semibold">
                {admin.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"}
              </span>
            </p>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setShowStatusDialog(false)}
              disabled={saving}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={handleStatusChange}
              disabled={saving}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
                admin.status === "ACTIVE"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {saving
                ? "Processing..."
                : admin.status === "ACTIVE"
                  ? "Deactivate Account"
                  : "Activate Account"}
            </button>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable components                                                        */
/* -------------------------------------------------------------------------- */

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  iconStyle,
}: {
  label: string;
  value: string;
  description: string;
  icon: ElementType;
  iconStyle: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>

          <p className="mt-2 truncate text-lg font-bold text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-lg p-2.5 ${iconStyle}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: ElementType;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold transition ${
        active
          ? "border-blue-600 text-blue-700"
          : "border-transparent text-slate-500 hover:text-slate-800"
      }`}
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-4">
      <div className="mt-0.5 rounded-lg bg-slate-100 p-2">
        <Icon className="h-4 w-4 text-slate-500" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-400">{label}</p>

        <p className="mt-1 break-words text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

function EditField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

function Modal({
  title,
  description,
  icon,
  onClose,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
            {icon}
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close dialog"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {description}
        </p>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}