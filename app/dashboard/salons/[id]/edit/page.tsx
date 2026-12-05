
"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

import {
  ChevronLeftIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  PhoneIcon,
  GlobeAltIcon,
  CheckCircleIcon,
  XCircleIcon,
  EnvelopeIcon,
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../../../components/DashboardLayout";

interface Salon {
  id: number;
  name: string;
  ownerFullName: string;
  status: string;
  description?: string;
  email?: string;
  phoneNumber?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
}

interface SalonFormData {
  name: string;
  description: string;
  email: string;
  phoneNumber: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  facebook: string;
  instagram: string;
  twitter: string;
}

type AlertType = "success" | "error" | "info";

const initialFormData: SalonFormData = {
  name: "",
  description: "",
  email: "",
  phoneNumber: "",
  website: "",
  address: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  facebook: "",
  instagram: "",
  twitter: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-50";

const labelClass =
  "mb-1.5 block text-[12px] font-semibold text-slate-700";

const helperClass = "mt-1.5 text-[11px] text-slate-400";

const getStatusConfig = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return {
        label: "Approved",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };

    case "PENDING_APPROVAL":
      return {
        label: "Pending Approval",
        className: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
      };

    case "REJECTED":
      return {
        label: "Rejected",
        className: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
      };

    default:
      return {
        label: status || "Unknown",
        className: "bg-slate-50 text-slate-600 border-slate-200",
        dot: "bg-slate-400",
      };
  }
};

async function readResponse(response: Response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

// Reusable form section
function FormSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          {icon}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

// Reusable field wrapper
function FormField({
  label,
  htmlFor,
  hint,
  required,
  children,
  className = "",
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>

      {children}

      {hint && <p className={helperClass}>{hint}</p>}
    </div>
  );
}

export default function EditSalonPage() {
  const router = useRouter();
  const params = useParams();
  const salonId = params.id as string;

  const alertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [salon, setSalon] = useState<Salon | null>(null);
  const [loadError, setLoadError] = useState("");

  const [alert, setAlert] = useState<{
    type: AlertType;
    message: string;
  } | null>(null);

  const [formData, setFormData] =
    useState<SalonFormData>({ ...initialFormData });

  const [originalFormData, setOriginalFormData] =
    useState<SalonFormData>({ ...initialFormData });

  const isDirty = useMemo(
    () => JSON.stringify(formData) !== JSON.stringify(originalFormData),
    [formData, originalFormData]
  );

  const showAlert = useCallback(
    (type: AlertType, message: string) => {
      if (alertTimer.current) {
        clearTimeout(alertTimer.current);
      }

      setAlert({ type, message });

      alertTimer.current = setTimeout(() => {
        setAlert(null);
      }, 5000);
    },
    []
  );

  const fetchSalon = useCallback(
    async (signal: AbortSignal) => {
      try {
        setLoading(true);
        setLoadError("");

        const token = localStorage.getItem("adminToken");

        if (!token) {
          router.replace("/");
          return;
        }

        const response = await fetch(`/api/auth/salon/${salonId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
          signal,
        });

        if (signal.aborted) return;

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          router.replace("/");
          return;
        }

        const data = await readResponse(response);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "The requested salon could not be found."
              : data.message || "Failed to fetch salon details."
          );
        }

        const salonData = data.data || data.value || data;

        if (!salonData || !salonData.id) {
          throw new Error("Invalid salon information received.");
        }

        const populatedForm: SalonFormData = {
          name: salonData.name || "",
          description: salonData.description || "",
          email: salonData.email || "",
          phoneNumber: salonData.phoneNumber || "",
          website: salonData.website || "",
          address: salonData.address || "",
          city: salonData.city || "",
          state: salonData.state || "",
          country: salonData.country || "",
          postalCode: salonData.postalCode || "",
          facebook: salonData.facebook || "",
          instagram: salonData.instagram || "",
          twitter: salonData.twitter || "",
        };

        setSalon(salonData);
        setFormData(populatedForm);
        setOriginalFormData(populatedForm);
      } catch (error) {
        if (signal.aborted) return;

        console.error("Error fetching salon:", error);

        const message =
          error instanceof Error
            ? error.message
            : "Failed to fetch salon details.";

        setLoadError(message);
        showAlert("error", message);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [salonId, router, showAlert]
  );

  useEffect(() => {
    const controller = new AbortController();

    const pending = window.setTimeout(() => fetchSalon(controller.signal), 0);

    return () => {
      window.clearTimeout(pending);
      controller.abort();
    };
  }, [fetchSalon]);

  useEffect(() => {
    return () => {
      if (alertTimer.current) {
        clearTimeout(alertTimer.current);
      }
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setFormData({ ...originalFormData });
    showAlert("info", "Changes have been discarded.");
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isDirty || saving) return;

    try {
      setSaving(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/");
        return;
      }

      const response = await fetch(`/api/auth/salon/${salonId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        router.replace("/");
        return;
      }

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update salon information."
        );
      }

      setOriginalFormData({ ...formData });

      showAlert("success", "Salon information updated successfully.");

      window.setTimeout(() => {
        router.push(`/dashboard/salons/${salonId}`);
      }, 1200);
    } catch (error) {
      console.error("Error updating salon:", error);

      showAlert(
        "error",
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the salon."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <DashboardLayout title="Edit Salon">
        <div className="flex min-h-[55vh] flex-col items-center justify-center">
          <div className="relative flex h-12 w-12 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-slate-200 border-t-indigo-600" />
            <BuildingOfficeIcon className="h-5 w-5 text-indigo-600" />
          </div>

          <p className="mt-5 text-sm font-semibold text-slate-700">
            Loading salon information
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Please wait while we retrieve the salon details.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // Error / not found state
  if (!salon) {
    return (
      <DashboardLayout title="Edit Salon">
        <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
            <ExclamationTriangleIcon className="h-7 w-7" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            Unable to load salon
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {loadError || "The salon could not be found."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                const controller = new AbortController();
                fetchSalon(controller.signal);
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Try Again
            </button>

            <Link
              href="/dashboard/salons"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Back to Salons
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const status = getStatusConfig(salon.status);

  return (
    <DashboardLayout
      title="Edit Salon"
      description="Manage salon profile information and business details."
      action={
        <Link
          href={`/dashboard/salons/${salonId}`}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Back to Details
        </Link>
      }
    >
      <div className="mx-auto max-w-6xl space-y-5 pb-24">

        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Link
            href="/dashboard"
            className="transition hover:text-indigo-600"
          >
            Dashboard
          </Link>

          <span>/</span>

          <Link
            href="/dashboard/salons"
            className="transition hover:text-indigo-600"
          >
            Salons
          </Link>

          <span>/</span>

          <Link
            href={`/dashboard/salons/${salonId}`}
            className="transition hover:text-indigo-600"
          >
            {salon.name}
          </Link>

          <span>/</span>

          <span className="font-medium text-slate-700">Edit</span>
        </div>

        {/* Notification */}
        {alert && (
          <div
            role="alert"
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
              alert.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : alert.type === "info"
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {alert.type === "success" ? (
              <CheckCircleIcon className="h-5 w-5 shrink-0" />
            ) : alert.type === "info" ? (
              <InformationCircleIcon className="h-5 w-5 shrink-0" />
            ) : (
              <XCircleIcon className="h-5 w-5 shrink-0" />
            )}

            <span className="flex-1 text-sm font-medium">
              {alert.message}
            </span>

            <button
              type="button"
              onClick={() => {
                if (alertTimer.current) {
                  clearTimeout(alertTimer.current);
                }
                setAlert(null);
              }}
              aria-label="Dismiss notification"
              className="rounded-md p-1 opacity-60 transition hover:opacity-100"
            >
              <XCircleIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Salon Profile Header */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                  <BuildingOfficeIcon className="h-7 w-7" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                      {salon.name}
                    </h2>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.className}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Owned by {salon.ownerFullName || "Unknown Owner"}
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Salon ID: #{salon.id}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 sm:self-center">
                <InformationCircleIcon className="h-4 w-4 text-amber-600" />
                <span className="text-xs font-medium text-amber-700">
                  Editing salon profile
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 border-t border-slate-100 bg-slate-50/70 sm:grid-cols-3">
            <div className="flex items-center gap-3 px-5 py-3.5 sm:border-r sm:border-slate-100">
              <BuildingOfficeIcon className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Business
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-700">
                  Salon
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3.5 sm:border-r sm:border-t-0 sm:border-slate-100">
              <EnvelopeIcon className="h-4 w-4 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Email
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                  {salon.email || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3.5 sm:border-t-0">
              <ClockIcon className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Current status
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-700">
                  {status.label}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Form */}
        <form onSubmit={handleUpdate} className="space-y-5">

          {/* Basic Information */}
          <FormSection
            title="Basic Information"
            description="Manage the salon's identity and general business information."
            icon={<BuildingOfficeIcon className="h-5 w-5" />}
          >
            <div className="grid gap-5 sm:grid-cols-2">

              <FormField
                label="Salon Name"
                htmlFor="name"
                required
                hint="The official name displayed to customers."
              >
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={150}
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter salon name"
                />
              </FormField>

              <FormField
                label="Email Address"
                htmlFor="email"
                hint="Primary business contact email."
              >
                <input
                  id="email"
                  name="email"
                  type="email"
                  maxLength={254}
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="salon@example.com"
                />
              </FormField>

              <FormField
                label="Salon Description"
                htmlFor="description"
                hint="A brief overview of the salon and its services."
                className="sm:col-span-2"
              >
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  maxLength={2000}
                  value={formData.description}
                  onChange={handleChange}
                  className={`${inputClass} resize-y`}
                  placeholder="Describe the salon, its services and what makes it unique..."
                />

                <div className="mt-1 flex justify-end">
                  <span className="text-[10px] text-slate-400">
                    {formData.description.length}/2000 characters
                  </span>
                </div>
              </FormField>
            </div>
          </FormSection>

          {/* Contact Information */}
          <FormSection
            title="Contact Information"
            description="Manage the contact channels customers can use to reach the salon."
            icon={<PhoneIcon className="h-5 w-5" />}
          >
            <div className="grid gap-5 sm:grid-cols-2">

              <FormField
                label="Phone Number"
                htmlFor="phoneNumber"
                hint="Include the appropriate country code."
              >
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  maxLength={30}
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="+44 7000 000000"
                />
              </FormField>

              <FormField
                label="Website URL"
                htmlFor="website"
                hint="The salon's official website."
              >
                <div className="relative">
                  <input
                    id="website"
                    name="website"
                    type="url"
                    maxLength={500}
                    value={formData.website}
                    onChange={handleChange}
                    className={`${inputClass} pr-10`}
                    placeholder="https://example.com"
                  />

                  {formData.website && (
                    <a
                      href={formData.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open salon website"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                    >
                      <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </FormField>
            </div>
          </FormSection>

          {/* Address */}
          <FormSection
            title="Business Address"
            description="Manage the registered or operating location of the salon."
            icon={<MapPinIcon className="h-5 w-5" />}
          >
            <div className="grid gap-5 sm:grid-cols-2">

              <FormField
                label="Street Address"
                htmlFor="address"
                className="sm:col-span-2"
              >
                <input
                  id="address"
                  name="address"
                  type="text"
                  maxLength={250}
                  value={formData.address}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter street address"
                />
              </FormField>

              <FormField label="City" htmlFor="city">
                <input
                  id="city"
                  name="city"
                  type="text"
                  maxLength={100}
                  value={formData.city}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter city"
                />
              </FormField>

              <FormField label="State / Region" htmlFor="state">
                <input
                  id="state"
                  name="state"
                  type="text"
                  maxLength={100}
                  value={formData.state}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter state or region"
                />
              </FormField>

              <FormField label="Country" htmlFor="country">
                <input
                  id="country"
                  name="country"
                  type="text"
                  maxLength={100}
                  value={formData.country}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter country"
                />
              </FormField>

              <FormField label="Postal Code" htmlFor="postalCode">
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  maxLength={20}
                  value={formData.postalCode}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter postal code"
                />
              </FormField>

              <div className="sm:col-span-2">
                <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 p-3">
                  <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <p className="text-xs leading-5 text-blue-700">
                    Ensure the address is accurate so customers can
                    identify the salon&apos;s business location.
                  </p>
                </div>
              </div>
            </div>
          </FormSection>

          {/* Social Media */}
          <FormSection
            title="Social Media Profiles"
            description="Connect the salon's social media presence and online profiles."
            icon={<GlobeAltIcon className="h-5 w-5" />}
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              <FormField
                label="Facebook"
                htmlFor="facebook"
                hint="Facebook profile or page URL."
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    f
                  </span>
                  <input
                    id="facebook"
                    name="facebook"
                    type="text"
                    maxLength={500}
                    value={formData.facebook}
                    onChange={handleChange}
                    className={`${inputClass} pl-9`}
                    placeholder="Facebook profile URL"
                  />
                </div>
              </FormField>

              <FormField
                label="Instagram"
                htmlFor="instagram"
                hint="Instagram profile URL or username."
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    @
                  </span>
                  <input
                    id="instagram"
                    name="instagram"
                    type="text"
                    maxLength={500}
                    value={formData.instagram}
                    onChange={handleChange}
                    className={`${inputClass} pl-9`}
                    placeholder="Instagram profile"
                  />
                </div>
              </FormField>

              <FormField
                label="Twitter / X"
                htmlFor="twitter"
                hint="Twitter or X profile URL."
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    𝕏
                  </span>
                  <input
                    id="twitter"
                    name="twitter"
                    type="text"
                    maxLength={500}
                    value={formData.twitter}
                    onChange={handleChange}
                    className={`${inputClass} pl-9`}
                    placeholder="Twitter / X profile"
                  />
                </div>
              </FormField>
            </div>
          </FormSection>

          {/* Information note */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />

            <div>
              <p className="text-xs font-semibold text-slate-700">
                Before saving
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Review all changes carefully. Updated information will
                be submitted to the system and associated with this
                salon&apos;s profile.
              </p>
            </div>
          </div>

          {/* Sticky Action Bar */}
          <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(15,23,42,0.04)] backdrop-blur-md lg:left-[var(--sidebar-width,256px)]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">

              <div className="hidden items-center gap-2 sm:flex">
                {isDirty ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-medium text-amber-700">
                      Unsaved changes
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
                    <span className="text-xs text-slate-500">
                      All changes saved
                    </span>
                  </>
                )}
              </div>

              <div className="ml-auto flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3">

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!isDirty || saving}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                >
                  Discard Changes
                </button>

                <Link
                  href={`/dashboard/salons/${salonId}`}
                  className="hidden rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:inline-flex"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={saving || !isDirty || !formData.name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  {saving ? (
                    <>
                      <ArrowPathIcon className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircleIcon className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

        </form>
      </div>
    </DashboardLayout>
  );
}
