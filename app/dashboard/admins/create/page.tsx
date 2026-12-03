
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/DashboardLayout";

import {
  ArrowLeftIcon,
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  XMarkIcon,
  InformationCircleIcon,
  LockClosedIcon,
  UserPlusIcon,
  ExclamationCircleIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

type AdminRole = "SUPER_ADMIN" | "ADMIN" | "MANAGER";
type AccountStatus = "ACTIVE" | "INACTIVE";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: AdminRole;
  status: AccountStatus;
  sendInvitation: boolean;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

const API_URL = "/api/auth/add-admin";

const INITIAL_FORM: FormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  role: "ADMIN",
  status: "ACTIVE",
  sendInvitation: true,
};

const ROLE_DETAILS: Record<
  AdminRole,
  { title: string; description: string; permissions: string[] }
> = {
  SUPER_ADMIN: {
    title: "Super Administrator",
    description:
      "Full platform control, including administrator management and system configuration.",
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
    title: "Administrator",
    description:
      "General administrative access for managing platform operations.",
    permissions: [
      "Manage platform users",
      "Manage salons and businesses",
      "Manage bookings and services",
      "View payments and transactions",
      "View platform reports",
    ],
  },
  MANAGER: {
    title: "Manager",
    description:
      "Restricted administrative access for day-to-day operational management.",
    permissions: [
      "View platform users",
      "View salons and businesses",
      "Manage assigned operational tasks",
      "View booking information",
    ],
  },
};

export default function CreateAdminPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const updateField = <K extends keyof FormData>(
    field: K,
    value: FormData[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field in errors) {
      setErrors((previous) => ({
        ...previous,
        [field]: undefined,
      }));
    }

    setErrorMessage("");
    setSuccessMessage("");
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (
      form.phone.trim() &&
      !/^[+()\d\s-]{7,20}$/.test(form.phone.trim())
    ) {
      newErrors.phone = "Enter a valid phone number.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!validateForm()) return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
      setErrorMessage(
        "Your session has expired. Please sign in again."
      );
      return;
    }

    setSubmitting(true);

    try {
      const fullName =
        `${form.firstName.trim()} ${form.lastName.trim()}`.trim();

      const payload = {
        fullName,
        email: form.email.trim().toLowerCase(),
        phoneNumber: form.phone.trim(),
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            "Unable to create administrator."
        );
      }

      setSuccessMessage(
        result.message || "Administrator created successfully."
      );

      setForm(INITIAL_FORM);
      setErrors({});

      // Allow the success message to be visible before navigation.
      setTimeout(() => {
        router.push("/dashboard/admins");
        router.refresh();
      }, 1200);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedRole = ROLE_DETAILS[form.role];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-[1200px] space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Breadcrumb and heading */}
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <Link
                href="/dashboard"
                className="transition hover:text-blue-600"
              >
                Dashboard
              </Link>
              <span>/</span>
              <Link
                href="/dashboard/admins"
                className="transition hover:text-blue-600"
              >
                Admin Management
              </Link>
              <span>/</span>
              <span className="font-medium text-slate-700">
                Create Administrator
              </span>
            </div>

            <Link
              href="/dashboard/admins"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to administrators
            </Link>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create Administrator
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Add a new administrator and configure their platform access.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              {/* Main form */}
              <div className="space-y-6">
                {/* Personal information */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                      <UserIcon className="h-5 w-5 text-blue-600" />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Personal Information
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Enter the administrator&apos;s basic details.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 p-5 sm:grid-cols-2">
                    <FormField
                      label="First Name"
                      required
                      error={errors.firstName}
                    >
                      <input
                        type="text"
                        value={form.firstName}
                        onChange={(e) =>
                          updateField("firstName", e.target.value)
                        }
                        placeholder="Enter first name"
                        autoComplete="given-name"
                        className={inputClass(!!errors.firstName)}
                      />
                    </FormField>

                    <FormField
                      label="Last Name"
                      required
                      error={errors.lastName}
                    >
                      <input
                        type="text"
                        value={form.lastName}
                        onChange={(e) =>
                          updateField("lastName", e.target.value)
                        }
                        placeholder="Enter last name"
                        autoComplete="family-name"
                        className={inputClass(!!errors.lastName)}
                      />
                    </FormField>
                  </div>
                </section>

                {/* Contact information */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                      <EnvelopeIcon className="h-5 w-5 text-blue-600" />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Contact Information
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Administrator contact and login details.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 p-5 sm:grid-cols-2">
                    <FormField
                      label="Email Address"
                      required
                      error={errors.email}
                    >
                      <div className="relative">
                        <EnvelopeIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            updateField("email", e.target.value)
                          }
                          placeholder="admin@example.com"
                          autoComplete="email"
                          className={`${inputClass(
                            !!errors.email
                          )} pl-10`}
                        />
                      </div>
                    </FormField>

                    <FormField
                      label="Phone Number"
                      error={errors.phone}
                      optional
                    >
                      <div className="relative">
                        <PhoneIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) =>
                            updateField("phone", e.target.value)
                          }
                          placeholder="+44 7700 900000"
                          autoComplete="tel"
                          className={`${inputClass(
                            !!errors.phone
                          )} pl-10`}
                        />
                      </div>
                    </FormField>
                  </div>
                </section>

                {/* Role assignment */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                      <ShieldCheckIcon className="h-5 w-5 text-blue-600" />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Role Assignment
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Select the administrator&apos;s access level.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 p-5">
                    {(
                      Object.entries(ROLE_DETAILS) as [
                        AdminRole,
                        (typeof ROLE_DETAILS)[AdminRole]
                      ][]
                    ).map(([role, details]) => (
                      <button
                        type="button"
                        key={role}
                        onClick={() => updateField("role", role)}
                        className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${
                          form.role === role
                            ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            form.role === role
                              ? "border-blue-600"
                              : "border-slate-300"
                          }`}
                        >
                          {form.role === role && (
                            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {details.title}
                            </p>

                            {role === "SUPER_ADMIN" && (
                              <span className="rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
                                Full access
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-sm leading-5 text-slate-500">
                            {details.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                    <p className="text-xs leading-5 text-slate-500">
                      Role selection is currently a frontend setting. Your
                      backend must support role assignment before the selected
                      role can be saved.
                    </p>
                  </div>
                </section>

                {/* Account configuration */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                      <LockClosedIcon className="h-5 w-5 text-blue-600" />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Account Configuration
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Configure initial account access.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 p-5">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Initial Account Status
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => updateField("status", "ACTIVE")}
                          className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
                            form.status === "ACTIVE"
                              ? "border-blue-500 bg-blue-50"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <CheckCircleIcon
                            className={`h-5 w-5 ${
                              form.status === "ACTIVE"
                                ? "text-blue-600"
                                : "text-slate-400"
                            }`}
                          />
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              Active
                            </p>
                            <p className="text-xs text-slate-500">
                              Enable account access
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => updateField("status", "INACTIVE")}
                          className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
                            form.status === "INACTIVE"
                              ? "border-blue-500 bg-blue-50"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <XMarkIcon
                            className={`h-5 w-5 ${
                              form.status === "INACTIVE"
                                ? "text-blue-600"
                                : "text-slate-400"
                            }`}
                          />
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              Inactive
                            </p>
                            <p className="text-xs text-slate-500">
                              Disable account access
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={form.sendInvitation}
                          onChange={(e) =>
                            updateField("sendInvitation", e.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />

                        <span>
                          <span className="block text-sm font-semibold text-slate-800">
                            Send account invitation
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-500">
                            Request an invitation email containing account
                            activation instructions. Email delivery requires
                            backend integration.
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                    <p className="text-xs leading-5 text-slate-500">
                      Initial status and invitation preferences are not yet
                      submitted to the current backend endpoint.
                    </p>
                  </div>
                </section>

                {/* Feedback messages */}
                {successMessage && (
                  <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                    <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="text-sm font-semibold text-emerald-800">
                        Administrator created
                      </p>
                      <p className="mt-1 text-sm text-emerald-700">
                        {successMessage}
                      </p>
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
                    <ExclamationCircleIcon className="h-5 w-5 shrink-0 text-rose-600" />
                    <p className="text-sm text-rose-700">{errorMessage}</p>
                  </div>
                )}

                {/* Form actions */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Link
                    href="/dashboard/admins"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </Link>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <UserPlusIcon className="h-4 w-4" />
                        Create Administrator
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Sidebar */}
              <aside className="space-y-6">
                {/* Selected role summary */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-200 px-5 py-4">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Access Summary
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Permissions associated with the selected role.
                    </p>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                        <ShieldCheckIcon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {selectedRole.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          Selected role
                        </p>
                      </div>
                    </div>

                    <div className="my-4 border-t border-slate-100" />

                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Permission overview
                    </p>

                    <ul className="space-y-3">
                      {selectedRole.permissions.map((permission) => (
                        <li
                          key={permission}
                          className="flex items-start gap-2.5"
                        >
                          <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          <span className="text-sm text-slate-600">
                            {permission}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 rounded-lg bg-amber-50 p-3">
                      <div className="flex items-start gap-2">
                        <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <p className="text-xs leading-5 text-amber-800">
                          The actual permissions must be enforced by your
                          backend authorization rules. This overview is
                          informational.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security information */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <LockClosedIcon className="h-5 w-5 text-blue-600" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Security Information
                    </h3>
                  </div>

                  <div className="mt-4 space-y-4">
                    <SecurityItem
                      title="Secure account activation"
                      description="Use a verified invitation or activation flow."
                    />
                    <SecurityItem
                      title="Role-based access"
                      description="Assign only the access required for the role."
                    />
                    <SecurityItem
                      title="Activity tracking"
                      description="Record administrator actions in an audit log."
                    />
                  </div>
                </div>

                {/* Profile preview */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <UserCircleIcon className="h-5 w-5 text-blue-600" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Profile Preview
                    </h3>
                  </div>

                  <div className="mt-5 flex flex-col items-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-blue-700">
                      {form.firstName || form.lastName
                        ? `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase()
                        : "AD"}
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      {form.firstName || form.lastName
                        ? `${form.firstName} ${form.lastName}`.trim()
                        : "Administrator Name"}
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      {form.email || "admin@example.com"}
                    </p>

                    <span className="mt-3 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {selectedRole.title}
                    </span>

                    <span
                      className={`mt-2 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        form.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {form.status === "ACTIVE" ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

function FormField({
  label,
  required,
  optional,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
        {optional && (
          <span className="ml-1 text-xs font-normal text-slate-400">
            (Optional)
          </span>
        )}
      </label>

      {children}

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
          <ExclamationCircleIcon className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}

function inputClass(hasError = false) {
  return `w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
  }`;
}

function SecurityItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-50">
        <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-800">{title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}
