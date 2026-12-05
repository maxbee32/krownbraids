
"use client";

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useRouter } from "next/navigation";

import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilSquareIcon,
  EyeIcon,
  PhoneIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  ListBulletIcon,
  Squares2X2Icon,
  CreditCardIcon,
  PlusIcon,
  TruckIcon,
  FunnelIcon,
  ChevronDownIcon,
  XMarkIcon,
  InformationCircleIcon,
  ClockIcon,
  BuildingOfficeIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";

import {
  SupplierDetailDrawer,
  SupplierWithStatus,
} from "./SupplierDetailDrawer";

// ==================================================
// TYPES
// ==================================================

type AlertType = "success" | "error" | "info";

type ViewMode = "grid" | "list";

// ==================================================
// HELPERS
// ==================================================

function mapStatusLabel(status: string | null): string {
  switch (status) {
    case "APPROVED":
      return "Active";
    case "PENDING_APPROVAL":
      return "Pending";
    case "PAYMENT_CONFIRMED":
      return "Awaiting Approval";
    case "REVIEW":
      return "In Review";
    case "REJECTED":
      return "Rejected";
    case "NOT_STARTED":
      return "Not Started";
    case "IN_PROGRESS":
      return "In Progress";
    default:
      return "Pending";
  }
}

function getStatusBadge(status: string | null): string {
  const styles: Record<string, string> = {
    APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    PENDING_APPROVAL: "border-amber-200 bg-amber-50 text-amber-700",
    PAYMENT_CONFIRMED: "border-sky-200 bg-sky-50 text-sky-700",
    REVIEW: "border-indigo-200 bg-indigo-50 text-indigo-700",
    REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
    NOT_STARTED: "border-slate-200 bg-slate-50 text-slate-600",
    IN_PROGRESS: "border-violet-200 bg-violet-50 text-violet-700",
  };

  return (
    styles[status || ""] ||
    "border-slate-200 bg-slate-50 text-slate-600"
  );
}

function getStatusDot(status: string | null): string {
  const styles: Record<string, string> = {
    APPROVED: "bg-emerald-500",
    PENDING_APPROVAL: "bg-amber-500",
    PAYMENT_CONFIRMED: "bg-sky-500",
    REVIEW: "bg-indigo-500",
    REJECTED: "bg-rose-500",
    NOT_STARTED: "bg-slate-400",
    IN_PROGRESS: "bg-violet-500",
  };

  return styles[status || ""] || "bg-slate-400";
}

function isActionableStatus(status: string | null) {
  return (
    status === "PENDING_APPROVAL" ||
    status === "PAYMENT_CONFIRMED"
  );
}

async function readResponse(response: Response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

// ==================================================
// REUSABLE COMPONENTS
// ==================================================

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
  valueClass = "text-slate-900",
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>

          <p className={`mt-3 text-2xl font-semibold tracking-tight tabular-nums ${valueClass}`}>
            {value.toLocaleString()}
          </p>

          <p className="mt-1.5 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string | null;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusBadge(status)}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${getStatusDot(status)}`} />
      {mapStatusLabel(status)}
    </span>
  );
}

function SectionHeading({
  title,
  description,
  count,
}: {
  title: string;
  description: string;
  count: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">
          {title}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-600">
        {count} {count === 1 ? "Supplier" : "Suppliers"}
      </span>
    </div>
  );
}

// ==================================================
// PAGE
// ==================================================

export default function SuppliersPage() {
  const router = useRouter();

  // ----------------------------------------------
  // State
  // ----------------------------------------------

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [suppliers, setSuppliers] = useState<SupplierWithStatus[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(
    null
  );

  const [alert, setAlert] = useState<{
    type: AlertType;
    message: string;
  } | null>(null);

  const [selectedSupplier, setSelectedSupplier] =
    useState<SupplierWithStatus | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectBusinessId, setRejectBusinessId] = useState<string | null>(
    null
  );
  const [rejectReason, setRejectReason] = useState("");

  const alertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drawerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const statusFilters = [
    "All",
    "Active",
    "Pending",
    "Awaiting Approval",
    "In Review",
    "Rejected",
  ];

  // ----------------------------------------------
  // Notifications
  // ----------------------------------------------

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

  const dismissAlert = () => {
    if (alertTimer.current) {
      clearTimeout(alertTimer.current);
    }

    setAlert(null);
  };

  useEffect(() => {
    return () => {
      if (alertTimer.current) {
        clearTimeout(alertTimer.current);
      }

      if (drawerTimer.current) {
        clearTimeout(drawerTimer.current);
      }
    };
  }, []);

  // ----------------------------------------------
  // Fetch suppliers
  // ----------------------------------------------

  const fetchSuppliers = useCallback(
    async (signal?: AbortSignal) => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/");
        return;
      }

      try {
        setError(null);

        const res = await fetch("/api/auth/supplier", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
          signal,
        });

        if (signal?.aborted) return;

        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("adminToken");
          router.replace("/");
          return;
        }

        const data = await readResponse(res);

        if (!res.ok) {
          throw new Error(
            data.message || "Failed to load suppliers."
          );
        }

        const supplierData = data.data || [];

        if (!Array.isArray(supplierData)) {
          throw new Error("Invalid supplier data received from server.");
        }

        setSuppliers(supplierData);
      } catch (err) {
        if (signal?.aborted) return;

        console.error("Fetch suppliers error:", err);

        const message =
          err instanceof Error
            ? err.message
            : "Failed to load suppliers. Please try again.";

        setError(message);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [router]
  );

  useEffect(() => {
    const controller = new AbortController();

    const pending = window.setTimeout(() => fetchSuppliers(controller.signal), 0);

    return () => {
      window.clearTimeout(pending);
      controller.abort();
    };
  }, [fetchSuppliers]);

  const handleRefresh = () => {
    if (refreshing) return;

    setRefreshing(true);
    fetchSuppliers();
  };

  // ----------------------------------------------
  // Drawer handlers
  // ----------------------------------------------

  const openDrawer = (supplier: SupplierWithStatus) => {
    if (drawerTimer.current) {
      clearTimeout(drawerTimer.current);
    }

    setSelectedSupplier(supplier);
    setDrawerOpen(true);
  };

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);

    if (drawerTimer.current) {
      clearTimeout(drawerTimer.current);
    }

    drawerTimer.current = setTimeout(() => {
      setSelectedSupplier(null);
    }, 250);
  }, []);

  useEffect(() => {
    if (!drawerOpen && !rejectModalOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (rejectModalOpen) {
          setRejectModalOpen(false);
          setRejectBusinessId(null);
          setRejectReason("");
        } else {
          closeDrawer();
        }
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, rejectModalOpen, closeDrawer]);

  // ----------------------------------------------
  // Update supplier locally
  // ----------------------------------------------

  const updateSupplierStatus = (
    businessId: string,
    status: string
  ) => {
    setSuppliers((prev) =>
      prev.map((supplier) =>
        supplier.businessId === businessId
          ? { ...supplier, status }
          : supplier
      )
    );

    setSelectedSupplier((prev) =>
      prev && prev.businessId === businessId
        ? { ...prev, status }
        : prev
    );
  };

  // ----------------------------------------------
  // Approve supplier
  // ----------------------------------------------

  const handleApprove = async (businessId: string | null) => {
    if (!businessId) {
      showAlert(
        "error",
        "This supplier hasn't started onboarding yet."
      );
      return;
    }

    if (actionLoadingId) return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.replace("/");
      return;
    }

    setActionLoadingId(businessId);

    try {
      const res = await fetch(
        `/api/auth/supplier/approve?id=${encodeURIComponent(businessId)}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("adminToken");
        router.replace("/");
        return;
      }

      const data = await readResponse(res);

      if (res.ok && data.status === "success") {
        updateSupplierStatus(businessId, "APPROVED");

        closeDrawer();

        showAlert("success", "Supplier approved successfully.");
      } else {
        showAlert(
          "error",
          data.message || "Failed to approve supplier."
        );
      }
    } catch (err) {
      console.error("Approve supplier error:", err);
      showAlert("error", "Failed to approve supplier.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // ----------------------------------------------
  // Reject supplier
  // ----------------------------------------------

  const handleReject = (businessId: string | null) => {
    if (!businessId) {
      showAlert(
        "error",
        "This supplier hasn't started onboarding yet."
      );
      return;
    }

    setRejectBusinessId(businessId);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectBusinessId || actionLoadingId) return;

    if (!rejectReason.trim()) {
      showAlert("error", "Please provide a reason for rejection.");
      return;
    }

    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.replace("/");
      return;
    }

    const businessId = rejectBusinessId;

    setActionLoadingId(businessId);

    try {
      const res = await fetch(
        `/api/auth/supplier/reject?id=${encodeURIComponent(businessId)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          body: JSON.stringify({
            rejectionReason: rejectReason.trim(),
          }),
        }
      );

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("adminToken");
        router.replace("/");
        return;
      }

      const data = await readResponse(res);

      if (res.ok && data.status === "success") {
        updateSupplierStatus(businessId, "REJECTED");

        closeDrawer();

        setRejectModalOpen(false);
        setRejectBusinessId(null);
        setRejectReason("");

        showAlert("success", "Supplier rejected successfully.");
      } else {
        showAlert(
          "error",
          data.message || "Failed to reject supplier."
        );
      }
    } catch (err) {
      console.error("Reject supplier error:", err);
      showAlert("error", "Failed to reject supplier.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // ----------------------------------------------
  // Filtering and statistics
  // ----------------------------------------------

  const filteredSuppliers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return suppliers.filter((supplier) => {
      const matchesSearch =
        (supplier.fullName || "").toLowerCase().includes(search) ||
        (supplier.email || "").toLowerCase().includes(search) ||
        (supplier.companyName || "").toLowerCase().includes(search) ||
        (supplier.phone || "").toLowerCase().includes(search);

      const matchesStatus =
        filterStatus === "All" ||
        mapStatusLabel(supplier.status) === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [suppliers, searchTerm, filterStatus]);

  const stats = useMemo(
    () => ({
      total: suppliers.length,

      approved: suppliers.filter(
        (supplier) => supplier.status === "APPROVED"
      ).length,

      pending: suppliers.filter(
        (supplier) =>
          supplier.status === "PENDING_APPROVAL" ||
          supplier.status === "PAYMENT_CONFIRMED"
      ).length,

      rejected: suppliers.filter(
        (supplier) => supplier.status === "REJECTED"
      ).length,
    }),
    [suppliers]
  );

  const clearFilters = () => {
    setSearchTerm("");
    setFilterStatus("All");
  };

  // ==================================================
  // LOADING STATE
  // ==================================================

  if (loading) {
    return (
      <DashboardLayout title="Suppliers">
        <div className="flex min-h-[55vh] flex-col items-center justify-center">
          <div className="relative flex h-12 w-12 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-slate-200 border-t-indigo-600" />
            <TruckIcon className="h-5 w-5 text-indigo-600" />
          </div>

          <p className="mt-5 text-sm font-semibold text-slate-700">
            Loading supplier records
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Retrieving supplier information...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // ==================================================
  // MAIN UI
  // ==================================================

  return (
    <DashboardLayout
      title="Suppliers"
      description="Manage supplier registrations, business accounts and approvals."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">
              Refresh
            </span>
          </button>

          <div className="flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-md p-1.5 transition ${
                viewMode === "grid"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              }`}
              title="Grid View"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
            >
              <Squares2X2Icon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-md p-1.5 transition ${
                viewMode === "list"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              }`}
              title="List View"
              aria-label="List view"
              aria-pressed={viewMode === "list"}
            >
              <ListBulletIcon className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled
            title="Supplier creation is not connected yet"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2.5 text-sm font-medium text-white opacity-60"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add Supplier</span>
          </button>
        </div>
      }
    >
      <div className="min-h-full space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

        {/* ==========================================
            NOTIFICATIONS
        ========================================== */}

        {alert && (
          <div
            role="alert"
            className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 ${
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
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
            )}

            <span className="flex-1 text-sm font-medium">
              {alert.message}
            </span>

            <button
              type="button"
              onClick={dismissAlert}
              aria-label="Dismiss notification"
              className="rounded-md p-1 opacity-60 transition hover:opacity-100"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ==========================================
            ERROR STATE
        ========================================== */}

        {error && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
            <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                Unable to load supplier records
              </p>
              <p className="mt-0.5 text-xs">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <ArrowPathIcon className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Retry
            </button>
          </div>
        )}

        {/* ==========================================
            PAGE INTRODUCTION
        ========================================== */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <TruckIcon className="h-4 w-4 text-indigo-600" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                Supplier Management
              </span>
            </div>

            <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
              Supplier Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Monitor supplier activity, review applications and manage approvals.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-600">
              Supplier Directory
            </span>
          </div>
        </div>

        {/* ==========================================
            STATISTICS
        ========================================== */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Suppliers"
            value={stats.total}
            description="Registered suppliers"
            icon={<TruckIcon className="h-5 w-5" />}
            iconClass="bg-indigo-50 text-indigo-600"
          />

          <StatCard
            title="Approved Suppliers"
            value={stats.approved}
            description="Active supplier accounts"
            icon={<CheckCircleIcon className="h-5 w-5" />}
            iconClass="bg-emerald-50 text-emerald-600"
            valueClass="text-emerald-700"
          />

          <StatCard
            title="Awaiting Review"
            value={stats.pending}
            description="Pending approval or payment confirmation"
            icon={<ClockIcon className="h-5 w-5" />}
            iconClass="bg-amber-50 text-amber-600"
            valueClass="text-amber-700"
          />

          <StatCard
            title="Rejected"
            value={stats.rejected}
            description="Rejected applications"
            icon={<XCircleIcon className="h-5 w-5" />}
            iconClass="bg-rose-50 text-rose-600"
            valueClass="text-rose-700"
          />
        </div>

        {/* ==========================================
            SEARCH AND FILTERS
        ========================================== */}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Supplier Directory
              </h3>

              <p className="mt-0.5 text-xs text-slate-500">
                Search and manage registered suppliers.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <UsersIcon className="h-4 w-4 text-slate-400" />
              {filteredSuppliers.length} results
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">

            {/* Search */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

              <div className="relative w-full lg:max-w-md">
                <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  placeholder="Search name, email, company or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10"
                />
              </div>

              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-900">
                  {filteredSuppliers.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-900">
                  {suppliers.length}
                </span>{" "}
                suppliers
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">

              <div className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <FunnelIcon className="h-4 w-4" />
                Status
              </div>

              {statusFilters.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilterStatus(status)}
                  aria-pressed={filterStatus === status}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    filterStatus === status
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {status}
                </button>
              ))}

              {(searchTerm || filterStatus !== "All") && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-auto text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ==========================================
            SUPPLIER RESULTS
        ========================================== */}

        {!error && (
          <section className="space-y-4">

            <SectionHeading
              title={viewMode === "grid" ? "Supplier Accounts" : "Supplier Records"}
              description={
                viewMode === "grid"
                  ? "View supplier profiles and manage their account status."
                  : "Review supplier information in a structured table."
              }
              count={filteredSuppliers.length}
            />

            {/* ======================================
                GRID VIEW
            ====================================== */}

            {viewMode === "grid" && filteredSuppliers.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                {filteredSuppliers.map((supplier) => {
                  const actionable = isActionableStatus(supplier.status);

                  const isWorking =
                    actionLoadingId === supplier.businessId;

                  return (
                    <article
                      key={supplier.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                    >
                      {/* Card Header */}
                      <div className="p-5">

                        <div className="flex items-start justify-between gap-3">

                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                              <BuildingOfficeIcon className="h-5 w-5" />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-slate-900">
                                {supplier.companyName || supplier.fullName}
                              </h3>

                              <p className="mt-1 truncate text-xs text-slate-500">
                                {supplier.fullName}
                              </p>
                            </div>
                          </div>

                          {supplier.isVerified && (
                            <div
                              className="flex shrink-0 items-center gap-1 rounded-md border border-sky-100 bg-sky-50 px-2 py-1 text-sky-700"
                              title="Verified supplier"
                            >
                              <ShieldCheckIcon className="h-3.5 w-3.5" />
                              <span className="text-[10px] font-semibold">
                                Verified
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Contact Details */}
                        <div className="mt-5 space-y-3">

                          <div className="flex items-center gap-2.5">
                            <EnvelopeIcon className="h-4 w-4 shrink-0 text-slate-400" />

                            <span className="truncate text-xs text-slate-600">
                              {supplier.email || "No email provided"}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <PhoneIcon className="h-4 w-4 shrink-0 text-slate-400" />

                            <span className="truncate text-xs text-slate-600">
                              {supplier.phone || "No phone provided"}
                            </span>
                          </div>

                          {supplier.planName && (
                            <div className="flex items-center gap-2.5">
                              <CreditCardIcon className="h-4 w-4 shrink-0 text-slate-400" />

                              <span className="truncate text-xs text-slate-600">
                                {supplier.planName}
                              </span>
                            </div>
                          )}
                        </div>

                      </div>

                      {/* Card Footer */}
                      <div className="mt-auto border-t border-slate-100 bg-slate-50/50 p-5">

                        <div className="mb-4 flex items-center justify-between gap-2">
                          <StatusBadge status={supplier.status} />

                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                supplier.paymentStatus === "SUCCESS"
                                  ? "bg-emerald-500"
                                  : "bg-slate-300"
                              }`}
                            />

                            <span
                              className={`text-[11px] font-semibold ${
                                supplier.paymentStatus === "SUCCESS"
                                  ? "text-emerald-600"
                                  : "text-slate-400"
                              }`}
                            >
                              {supplier.paymentStatus === "SUCCESS"
                                ? "Paid"
                                : "Unpaid"}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-2">

                          <button
                            type="button"
                            onClick={() => openDrawer(supplier)}
                            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                          >
                            <EyeIcon className="h-4 w-4" />
                            View Details
                          </button>

                          {actionable ? (
                            <button
                              type="button"
                              onClick={() => handleApprove(supplier.businessId)}
                              disabled={!!actionLoadingId}
                              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isWorking ? (
                                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                              ) : (
                                <CheckCircleIcon className="h-4 w-4" />
                              )}
                              Approve
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title="Editing is not connected yet"
                              className="flex cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-400 opacity-60"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                              Edit
                            </button>
                          )}
                        </div>

                        {actionable && (
                          <button
                            type="button"
                            onClick={() => handleReject(supplier.businessId)}
                            disabled={!!actionLoadingId}
                            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircleIcon className="h-4 w-4" />
                            Reject Application
                          </button>
                        )}

                      </div>
                    </article>
                  );
                })}

              </div>
            )}

            {/* ======================================
                LIST VIEW
            ====================================== */}

            {viewMode === "list" && filteredSuppliers.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px]">

                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Supplier
                        </th>

                        <th className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Contact
                        </th>

                        <th className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Plan
                        </th>

                        <th className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Payment
                        </th>

                        <th className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Status
                        </th>

                        <th className="px-5 py-3.5 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredSuppliers.map((supplier) => {
                        const actionable = isActionableStatus(supplier.status);

                        const isWorking =
                          actionLoadingId === supplier.businessId;

                        return (
                          <tr
                            key={supplier.id}
                            className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/70"
                          >

                            {/* Supplier */}
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                  <TruckIcon className="h-4 w-4" />
                                </div>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="max-w-[180px] truncate text-sm font-semibold text-slate-900">
                                      {supplier.companyName || supplier.fullName}
                                    </p>

                                    {supplier.isVerified && (
                                      <ShieldCheckIcon
                                        className="h-4 w-4 shrink-0 text-sky-600"
                                        title="Verified supplier"
                                      />
                                    )}
                                  </div>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {supplier.fullName}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Contact */}
                            <td className="px-5 py-4">
                              <p className="max-w-[180px] truncate text-xs font-medium text-slate-700">
                                {supplier.email || "—"}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {supplier.phone || "—"}
                              </p>
                            </td>

                            {/* Plan */}
                            <td className="px-5 py-4 text-xs text-slate-600">
                              {supplier.planName || "—"}
                            </td>

                            {/* Payment */}
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                  supplier.paymentStatus === "SUCCESS"
                                    ? "text-emerald-600"
                                    : "text-slate-400"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    supplier.paymentStatus === "SUCCESS"
                                      ? "bg-emerald-500"
                                      : "bg-slate-300"
                                  }`}
                                />

                                {supplier.paymentStatus === "SUCCESS"
                                  ? "Paid"
                                  : "Unpaid"}
                              </span>
                            </td>

                            {/* Status */}
                            <td className="px-5 py-4">
                              <StatusBadge status={supplier.status} />
                            </td>

                            {/* Actions */}
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-1.5">

                                <button
                                  type="button"
                                  onClick={() => openDrawer(supplier)}
                                  title="View supplier"
                                  aria-label="View supplier"
                                  className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                  <EyeIcon className="h-4 w-4" />
                                </button>

                                {actionable ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleApprove(supplier.businessId)}
                                      disabled={!!actionLoadingId}
                                      title="Approve supplier"
                                      aria-label="Approve supplier"
                                      className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-40"
                                    >
                                      {isWorking ? (
                                        <ArrowPathIcon className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircleIcon className="h-4 w-4" />
                                      )}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleReject(supplier.businessId)}
                                      disabled={!!actionLoadingId}
                                      title="Reject supplier"
                                      aria-label="Reject supplier"
                                      className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 disabled:opacity-40"
                                    >
                                      <XCircleIcon className="h-4 w-4" />
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    disabled
                                    title="Editing is not connected yet"
                                    aria-label="Edit supplier unavailable"
                                    className="cursor-not-allowed rounded-lg p-2 text-slate-300"
                                  >
                                    <PencilSquareIcon className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-3">
                  <p className="text-xs text-slate-500">
                    Showing {filteredSuppliers.length} supplier
                    {filteredSuppliers.length !== 1 ? "s" : ""}
                  </p>

                  <p className="text-xs font-medium text-slate-400">
                    Krownbraids Administration
                  </p>
                </div>
              </div>
            )}

            {/* ======================================
                EMPTY STATE
            ====================================== */}

            {filteredSuppliers.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                  {suppliers.length === 0 ? (
                    <TruckIcon className="h-8 w-8" />
                  ) : (
                    <MagnifyingGlassIcon className="h-8 w-8" />
                  )}
                </div>

                <h3 className="mt-5 text-base font-semibold text-slate-900">
                  {suppliers.length === 0
                    ? "No suppliers registered"
                    : "No matching suppliers"}
                </h3>

                <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500">
                  {suppliers.length === 0
                    ? "Supplier registrations will appear here when businesses sign up."
                    : "We couldn't find suppliers matching your search or selected filters."}
                </p>

                {(searchTerm || filterStatus !== "All") && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                  >
                    Clear Filters
                  </button>
                )}

              </div>
            )}

          </section>
        )}

        {/* ==========================================
            DETAIL DRAWER
        ========================================== */}

        <SupplierDetailDrawer
          supplier={selectedSupplier}
          isOpen={drawerOpen}
          onClose={closeDrawer}
          onApprove={handleApprove}
          onReject={handleReject}
          isWorking={
            !!selectedSupplier &&
            actionLoadingId === selectedSupplier.businessId
          }
          onNotify={showAlert}
        />

        {/* ==========================================
            REJECTION MODAL
        ========================================== */}

        {rejectModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (
                e.target === e.currentTarget &&
                !actionLoadingId
              ) {
                setRejectModalOpen(false);
                setRejectBusinessId(null);
                setRejectReason("");
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reject-title"
              className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            >

              {/* Modal Header */}
              <div className="flex items-start gap-3 border-b border-slate-100 p-5">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <ExclamationTriangleIcon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3
                    id="reject-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Reject Supplier
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    You are about to reject this supplier application.
                    Provide a clear reason before proceeding.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (actionLoadingId) return;

                    setRejectModalOpen(false);
                    setRejectBusinessId(null);
                    setRejectReason("");
                  }}
                  disabled={!!actionLoadingId}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>

              </div>

              {/* Modal Body */}
              <div className="space-y-4 p-5">

                <div>
                  <label
                    htmlFor="rejectReason"
                    className="mb-2 block text-xs font-semibold text-slate-700"
                  >
                    Rejection Reason
                    <span className="ml-1 text-rose-500">*</span>
                  </label>

                  <textarea
                    id="rejectReason"
                    rows={5}
                    maxLength={1000}
                    autoFocus
                    disabled={!!actionLoadingId}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Explain why this supplier application is being rejected..."
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:bg-slate-50"
                  />

                  <div className="mt-1.5 flex items-center justify-between">
                    <p className="text-[11px] text-slate-400">
                      Provide a clear and professional explanation.
                    </p>

                    <span className="text-[10px] tabular-nums text-slate-400">
                      {rejectReason.length}/1000
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3">
                  <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

                  <p className="text-xs leading-5 text-amber-700">
                    The rejection reason will be submitted with this
                    application and may be visible to the supplier.
                  </p>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={() => {
                    setRejectModalOpen(false);
                    setRejectBusinessId(null);
                    setRejectReason("");
                  }}
                  disabled={!!actionLoadingId}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={confirmReject}
                  disabled={
                    !rejectReason.trim() ||
                    !!actionLoadingId
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoadingId ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin" />
                  ) : (
                    <XCircleIcon className="h-4 w-4" />
                  )}

                  {actionLoadingId
                    ? "Processing..."
                    : "Confirm Rejection"}
                </button>

              </div>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
