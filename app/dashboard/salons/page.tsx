
"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  BuildingOfficeIcon,
  MapPinIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilSquareIcon,
  EyeIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  ArrowPathIcon,
  ListBulletIcon,
  Squares2X2Icon,
  FunnelIcon,
  UsersIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";

interface Salon {
  id: number;
  name: string;
  ownerFullName: string;
  city: string;
  country: string;
  email: string;
  phoneNumber: string;
  status: string;
  createdAt: string;
  plan: string;
  profile: string;
  cover: string;
}

function adminAuthorization(token: string | null) {
  const raw = token?.trim().replace(/^Bearer\s+/i, "").trim();
  if (!raw) throw new Error("Please sign in again.");
  return "Bearer " + raw;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function salonRows(input: unknown, depth = 0): unknown[] | undefined {
  if (Array.isArray(input)) return input;
  if (!isRecord(input) || depth >= 3 || input.success === false) return;
  for (const key of ["data", "salons", "content", "value", "items", "results"]) {
    const rows = salonRows(input[key], depth + 1);
    if (rows) return rows;
  }
}

function readSalons(input: unknown): Salon[] {
  const rows = salonRows(input);
  if (!rows) throw new Error("Unexpected salon response");
  return rows.map((row) => {
    if (!isRecord(row)) throw new Error("Invalid salon");
    const raw = row.id ?? row.salonId;
    const id = typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : raw;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) {
      throw new Error("Invalid salon ID");
    }
    function text(...keys: string[]) {
      for (const key of keys) {
        const value = record[key];
        if (typeof value === "string" && value.trim()) return value.trim();
      }
      return "";
    }
    const record = row;
    const owner = [text("ownerFirstName", "firstName"), text("ownerLastName", "lastName")].filter(Boolean).join(" ");
    return {
      id,
      name: text("name", "salonName", "businessName", "companyName") || "Salon #" + id,
      ownerFullName: text("ownerFullName", "ownerName", "fullName", "contactName") || owner,
      email: text("email", "ownerEmail", "businessEmail"),
      phoneNumber: text("phoneNumber", "phone", "businessPhone"),
      city: text("city", "businessCity"),
      country: text("country", "businessCountry"),
      status: text("status", "approvalStatus").toUpperCase() || "UNKNOWN",
      createdAt: text("createdAt", "created_at", "registeredAt"),
      plan: text("planName", "subscriptionPlanName"),
      profile: text("profileImageUrl", "logoUrl"),
      cover: text("coverImageUrl"),
    };
  });
}

function SalonPhoto({ src, cover = false }: { src: string; cover?: boolean }) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src || !/^(https:\/\/|\/(?![\/\\]))/i.test(src)) return null;
  return (
    <Image unoptimized src={src} alt="" referrerPolicy="no-referrer"
      width={cover ? 640 : 48} height={cover ? 200 : 48}
      className={cover ? "mb-4 h-32 w-full rounded-lg object-cover" : "absolute inset-0 h-full w-full rounded-lg object-cover"}
      onError={() => setFailed(src)} />
  );
}

type AlertType = "success" | "error" | "info";

type AlertState = {
  type: AlertType;
  message: string;
} | null;

const statusFilters = [
  "All",
  "PENDING_APPROVAL",
  "ACTIVE",
  "REJECTED",
];

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700 border-emerald-200",
  PENDING_APPROVAL: "bg-amber-100 text-amber-700 border-amber-200",
  REJECTED: "bg-rose-100 text-rose-700 border-rose-200",
};

function formatDate(dateString: string) {
  if (!dateString) return "N/A";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusDisplay(status: string) {
  switch (status) {
    case "ACTIVE":
      return "Approved";
    case "PENDING_APPROVAL":
      return "Pending";
    case "REJECTED":
      return "Rejected";
    default:
      return status;
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "ACTIVE":
      return CheckCircleIcon;
    case "REJECTED":
      return XCircleIcon;
    default:
      return ClockIcon;
  }
}

function getInitials(name: string) {
  if (!name) return "S";

  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
}: {
  title: string;
  value: number | string;
  description: string;
  icon: React.ElementType;
  iconStyle: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${iconStyle}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function SalonsPage() {
  const router = useRouter();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [salons, setSalons] = useState<Salon[]>([]);
  const [loadingSalons, setLoadingSalons] = useState(true);

  const [processingId, setProcessingId] = useState<number | null>(null);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedSalonId, setSelectedSalonId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const [alert, setAlert] = useState<AlertState>(null);

  const showAlert = (type: AlertType, message: string) => {
    setAlert({ type, message });

    window.setTimeout(() => {
      setAlert((current) =>
        current?.message === message ? null : current
      );
    }, 5000);
  };

  const [loadError, setLoadError] = useState("");
  const fetchSalons = async () => {
    setLoadingSalons(true);
    setLoadError("");
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        router.push("/");
        return;
      }
      const response = await fetch("/api/auth/salon", {
        headers: { Authorization: adminAuthorization(token), Accept: "application/json" },
        cache: "no-store",
      });
      if (response.status === 401) {
        setSalons([]);
        setLoadError("Your session has expired. Please sign in again.");
        router.push("/");
        return;
      }
      if (!response.ok) {
        setSalons([]);
        setLoadError(response.status === 403
          ? "Your account does not have permission to view salons."
          : "Could not load salons (HTTP " + response.status + "). Please refresh.");
        return;
      }
      setSalons(readSalons(await response.json()));
    } catch {
      setSalons([]);
      setLoadError("Could not retrieve a valid salon list. Please refresh or check the salon API response.");
    } finally {
      setLoadingSalons(false);
    }
  };

  // Approve salon
  const handleApprove = async (salonId: number) => {
    try {
      setProcessingId(salonId);

      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/salon/approve", {
        method: "PUT",
        headers: {
          Authorization: adminAuthorization(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ salonId }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("success", "Salon approved successfully.");
        await fetchSalons();
      } else {
        showAlert(
          "error",
          data.message || "Failed to approve salon"
        );
      }
    } catch (error) {
      console.error("Error approving salon:", error);
      showAlert("error", "Failed to approve salon");
    } finally {
      setProcessingId(null);
    }
  };

  // Reject salon
  const handleReject = async () => {
    if (selectedSalonId === null || !rejectReason.trim()) {
      showAlert("error", "Please provide a reason for rejection.");
      return;
    }

    try {
      setProcessingId(selectedSalonId);

      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/salon/reject", {
        method: "PUT",
        headers: {
          Authorization: adminAuthorization(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          salonId: selectedSalonId,
          rejectionReason: rejectReason.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("success", "Salon rejected successfully.");

        setShowRejectModal(false);
        setRejectReason("");
        setSelectedSalonId(null);

        await fetchSalons();
      } else {
        showAlert(
          "error",
          data.message || "Failed to reject salon"
        );
      }
    } catch (error) {
      console.error("Error rejecting salon:", error);
      showAlert("error", "Failed to reject salon");
    } finally {
      setProcessingId(null);
    }
  };

  // Initial load
  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/");
      return;
    }

    const pending = window.setTimeout(fetchSalons, 0);
    return () => window.clearTimeout(pending);
  }, [router]);

  // Filter salons
  const filteredSalons = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return salons.filter((salon) => {
      const matchesSearch =
        !query ||
        salon.name?.toLowerCase().includes(query) ||
        salon.ownerFullName?.toLowerCase().includes(query) ||
        salon.city?.toLowerCase().includes(query) ||
        salon.email?.toLowerCase().includes(query);

      const matchesStatus =
        filterStatus === "All" ||
        salon.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [salons, searchTerm, filterStatus]);

  // Statistics
  const stats = useMemo(() => ({
    total: salons.length,
    pending: salons.filter(
      (salon) => salon.status === "PENDING_APPROVAL"
    ).length,
    approved: salons.filter(
      (salon) => salon.status === "ACTIVE"
    ).length,
    rejected: salons.filter(
      (salon) => salon.status === "REJECTED"
    ).length,
  }), [salons]);

  const getStatusBadge = (status: string) => {
    return (
      statusStyles[status] ||
      "bg-slate-100 text-slate-600 border-slate-200"
    );
  };

  const openRejectModal = (salonId: number) => {
    setSelectedSalonId(salonId);
    setRejectReason("");
    setShowRejectModal(true);
  };

  const closeRejectModal = () => {
    if (processingId !== null) return;

    setShowRejectModal(false);
    setSelectedSalonId(null);
    setRejectReason("");
  };

  return (
    <DashboardLayout
      title="Salons"
      description="Manage and review salon registrations across the platform."
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchSalons}
            disabled={loadingSalons}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${
                loadingSalons ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>

          <div className="flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-md p-2 transition ${
                viewMode === "grid"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              }`}
              title="Grid view"
              aria-label="Grid view"
            >
              <Squares2X2Icon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-md p-2 transition ${
                viewMode === "list"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              }`}
              title="List view"
              aria-label="List view"
            >
              <ListBulletIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      }
    >
      <div className="min-h-screen bg-slate-50">
      <div className="space-y-6 p-4 sm:p-6 lg:p-8">

        {/* Alert notification */}
        {alert && (
          <div
            role="alert"
            className={`flex items-center gap-3 rounded-lg border p-4 ${
              alert.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : alert.type === "info"
                ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {alert.type === "success" ? (
              <CheckCircleIcon className="h-5 w-5 shrink-0" />
            ) : (
              <XCircleIcon className="h-5 w-5 shrink-0" />
            )}

            <span className="text-sm font-medium">
              {alert.message}
            </span>

            <button
              type="button"
              onClick={() => setAlert(null)}
              className="ml-auto opacity-60 transition hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total salons"
            value={loadingSalons || loadError ? "—" : stats.total}
            description="Registered on the platform"
            icon={BuildingOfficeIcon}
            iconStyle="bg-indigo-50 text-indigo-600"
          />

          <StatCard
            title="Approved salons"
            value={loadingSalons || loadError ? "—" : stats.approved}
            description="Active salon accounts"
            icon={CheckCircleIcon}
            iconStyle="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Pending review"
            value={loadingSalons || loadError ? "—" : stats.pending}
            description="Awaiting approval"
            icon={ClockIcon}
            iconStyle="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Rejected salons"
            value={loadingSalons || loadError ? "—" : stats.rejected}
            description="Registration not approved"
            icon={XCircleIcon}
            iconStyle="bg-rose-50 text-rose-600"
          />
        </div>

        {/* Search and filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search by salon, owner, city..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-2 text-sm text-slate-500">
                <FunnelIcon className="h-4 w-4" />
                Status:
              </div>

              {statusFilters.map((status) => {
                const active = filterStatus === status;

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {status === "PENDING_APPROVAL"
                      ? "Pending"
                      : status === "ACTIVE"
                      ? "Approved"
                      : status === "REJECTED"
                      ? "Rejected"
                      : "All"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Results heading */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Salon directory
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredSalons.length} salon
              {filteredSalons.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </div>

        {/* Loading state */}
        {loadingSalons ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 shadow-sm">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />

            <p className="mt-4 text-sm font-medium text-slate-700">
              Loading salons...
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Retrieving salon registrations
            </p>
          </div>
        ) : loadError ? (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
            {loadError}
          </div>
        ) : filteredSalons.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <BuildingOfficeIcon className="h-7 w-7 text-slate-400" />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-900">
              {salons.length ? "No matching salons" : "No salons registered"}
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {salons.length ? "Try another name or status." : "New registrations will appear here."}
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setFilterStatus("All");
              }}
              className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {/* Grid view */}
            {viewMode === "grid" && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredSalons.map((salon) => {
                  const StatusIcon = getStatusIcon(salon.status);

                  return (
                    <div
                      key={salon.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                    >
                      <div>
                        <SalonPhoto src={salon.cover} cover />
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                              <BuildingOfficeIcon className="h-5 w-5" />
                              <SalonPhoto src={salon.profile} />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-slate-900">
                                {salon.name}
                              </h3>

                              <p className="mt-0.5 truncate text-xs text-slate-500">
                                {salon.ownerFullName || "Unknown Owner"}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadge(
                              salon.status
                            )}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            {getStatusDisplay(salon.status)}
                          </span>
                        </div>

                        {salon.plan && <p className="mt-3 text-xs font-medium text-slate-600">Plan · {salon.plan}</p>}
                        <div className="mt-5 space-y-3">
                          <div className="flex items-center gap-2.5 text-sm text-slate-600">
                            <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />

                            <span className="truncate">
                              {salon.city || "N/A"}
                              {salon.country
                                ? `, ${salon.country}`
                                : ""}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 text-sm text-slate-600">
                            <PhoneIcon className="h-4 w-4 shrink-0 text-slate-400" />

                            <span className="truncate">
                              {salon.phoneNumber || "N/A"}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 text-sm text-slate-600">
                            <EnvelopeIcon className="h-4 w-4 shrink-0 text-slate-400" />

                            <span className="truncate">
                              {salon.email || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card footer */}
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-400">
                            Registered
                          </span>

                          <span className="text-xs font-medium text-slate-600">
                            {formatDate(salon.createdAt)}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="mt-4 flex gap-2">
                          {salon.status === "PENDING_APPROVAL" ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleApprove(salon.id)
                                }
                                disabled={processingId === salon.id}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                              >
                                {processingId === salon.id ? (
                                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
                                ) : (
                                  <CheckCircleIcon className="h-4 w-4" />
                                )}
                                Approve
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  openRejectModal(salon.id)
                                }
                                disabled={processingId === salon.id}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                              >
                                <XCircleIcon className="h-4 w-4" />
                                Reject
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    `/dashboard/salons/${salon.id}`
                                  )
                                }
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                              >
                                <EyeIcon className="h-4 w-4" />
                                View
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    `/dashboard/salons/${salon.id}/edit`
                                  )
                                }
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                              >
                                <PencilSquareIcon className="h-4 w-4" />
                                Edit
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* List view */}
            {viewMode === "list" && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Salon
                        </th>

                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Owner
                        </th>

                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Contact
                        </th>

                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Location
                        </th>

                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Status
                        </th>

                        <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredSalons.map((salon) => {
                        const StatusIcon = getStatusIcon(salon.status);

                        return (
                          <tr
                            key={salon.id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                  <BuildingOfficeIcon className="h-4 w-4" />
                                  <SalonPhoto src={salon.profile} />
                                </div>

                                <div>
                                  <p className="text-sm font-semibold text-slate-900">
                                    {salon.name}
                                  </p>

                                  <p className="mt-0.5 text-xs text-slate-400">
                                    ID: {salon.id}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                                  {getInitials(
                                    salon.ownerFullName || "Owner"
                                  )}
                                </div>

                                <span className="text-sm text-slate-700">
                                  {salon.ownerFullName || "Unknown"}
                                </span>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-sm text-slate-700">
                                {salon.email || "N/A"}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {salon.phoneNumber || "N/A"}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="text-sm text-slate-700">
                                {salon.city || "N/A"}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {salon.country || ""}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusBadge(
                                  salon.status
                                )}`}
                              >
                                <StatusIcon className="h-3.5 w-3.5" />
                                {getStatusDisplay(salon.status)}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-1">
                                {salon.status === "PENDING_APPROVAL" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleApprove(salon.id)
                                      }
                                      disabled={processingId === salon.id}
                                      title="Approve salon"
                                      className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-50"
                                    >
                                      <CheckCircleIcon className="h-4 w-4" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        openRejectModal(salon.id)
                                      }
                                      title="Reject salon"
                                      className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50"
                                    >
                                      <XCircleIcon className="h-4 w-4" />
                                    </button>
                                  </>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    router.push(
                                      `/dashboard/salons/${salon.id}`
                                    )
                                  }
                                  title="View salon"
                                  className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                  <EyeIcon className="h-4 w-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    router.push(
                                      `/dashboard/salons/${salon.id}/edit`
                                    )
                                  }
                                  title="Edit salon"
                                  className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                  <PencilSquareIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-slate-200 px-5 py-4">
                  <p className="text-xs text-slate-500">
                    Showing{" "}
                    <span className="font-semibold text-slate-700">
                      {filteredSalons.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-700">
                      {salons.length}
                    </span>{" "}
                    salons
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Rejection modal */}
        {showRejectModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            onClick={closeRejectModal}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reject-modal-title"
              className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              {/* Modal heading */}
              <div className="flex items-start justify-between border-b border-slate-200 p-5">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <XCircleIcon className="h-5 w-5" />
                  </div>

                  <h3
                    id="reject-modal-title"
                    className="mt-3 text-lg font-semibold text-slate-900"
                  >
                    Reject salon
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Provide a reason for rejecting this registration.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeRejectModal}
                  disabled={processingId !== null}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              {/* Modal body */}
              <div className="p-5">
                <label
                  htmlFor="rejectionReason"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Rejection reason
                </label>

                <textarea
                  id="rejectionReason"
                  className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="Explain why this salon registration is being rejected..."
                  rows={4}
                  value={rejectReason}
                  onChange={(event) =>
                    setRejectReason(event.target.value)
                  }
                />

                <p className="mt-2 text-xs text-slate-400">
                  This reason will be sent to the salon owner.
                </p>
              </div>

              {/* Modal actions */}
              <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 p-4">
                <button
                  type="button"
                  onClick={closeRejectModal}
                  disabled={processingId !== null}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleReject}
                  disabled={
                    !rejectReason.trim() ||
                    processingId !== null
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processingId !== null ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    "Confirm rejection"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
</div>
    </DashboardLayout>
    
  );
}
