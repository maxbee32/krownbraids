
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  BuildingOffice2Icon,
  TruckIcon,
  UsersIcon,
  CalendarDaysIcon,
  ArrowTrendingUpIcon,
  ArrowPathIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
  ChartBarIcon,
  ShoppingBagIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  CircleStackIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../components/DashboardLayout";

interface Salon {
  id: number;
  name: string;
  ownerFullName?: string;
  city?: string;
  status: string;
  createdAt: string;
}

interface Supplier {
  id: number;
  name: string;
  ownerFullName?: string;
  city?: string;
  status: string;
  createdAt: string;
}

type Registration = {
  id: number;
  name: string;
  type: "Salon" | "Supplier";
  owner: string;
  city: string;
  status: string;
  createdAt: string;
};

type ApiRecord = Record<string, unknown>;

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  PENDING: "bg-amber-100 text-amber-700",
  PENDING_APPROVAL: "bg-amber-100 text-amber-700",
  REJECTED: "bg-rose-100 text-rose-700",
  SUSPENDED: "bg-slate-200 text-slate-700",
};

function getStatusClass(status: string) {
  return (
    STATUS_COLORS[status?.toUpperCase()] ||
    "bg-slate-100 text-slate-600"
  );
}

function formatStatus(status: string) {
  if (!status) return "Unknown";

  const normalized = status.toUpperCase();

  const labels: Record<string, string> = {
    ACTIVE: "Active",
    APPROVED: "Approved",
    PENDING: "Pending",
    PENDING_APPROVAL: "Pending",
    REJECTED: "Rejected",
    SUSPENDED: "Suspended",
  };

  return labels[normalized] ||
    normalized.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

function formatDate(date: string) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-GB").format(value);
}

function isWithinLastSevenDays(date: string) {
  const created = new Date(date);
  const now = new Date();
  const start = new Date(now);

  start.setDate(now.getDate() - 6);
  start.setHours(0, 0, 0, 0);

  return !Number.isNaN(created.getTime()) && created >= start;
}

function getLastSevenDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setDate(date.getDate() - (6 - index));

    return {
      date,
      label: date.toLocaleDateString("en-GB", {
        weekday: "short",
      }),
    };
  });
}

function getDailyCounts(items: { createdAt: string }[]) {
  const days = getLastSevenDays();

  return days.map(({ date }) => {
    return items.filter((item) => {
      const created = new Date(item.createdAt);

      return (
        !Number.isNaN(created.getTime()) &&
        created.getFullYear() === date.getFullYear() &&
        created.getMonth() === date.getMonth() &&
        created.getDate() === date.getDate()
      );
    }).length;
  });
}

/**
 * Supports common API response structures:
 * - [...]
 * - { data: [...] }
 * - { suppliers: [...] }
 * - { data: { suppliers: [...] } }
 * - { content: [...] }
 * - { value: [...] }
 */
function extractRecords(response: unknown): ApiRecord[] {
  if (Array.isArray(response)) {
    return response as ApiRecord[];
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const data = response as ApiRecord;

  const possibleArrays = [
    data.data,
    data.suppliers,
    data.salons,
    data.content,
    data.value,
    data.items,
    data.results,
  ];

  for (const item of possibleArrays) {
    if (Array.isArray(item)) {
      return item as ApiRecord[];
    }

    if (item && typeof item === "object") {
      const nested = item as ApiRecord;

      const nestedArray = [
        nested.data,
        nested.suppliers,
        nested.salons,
        nested.content,
        nested.items,
        nested.results,
      ].find(Array.isArray);

      if (Array.isArray(nestedArray)) {
        return nestedArray as ApiRecord[];
      }
    }
  }

  return [];
}

function getString(
  record: ApiRecord,
  keys: string[],
  fallback = ""
): string {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }

    if (typeof value === "number") {
      return String(value);
    }
  }

  return fallback;
}

function getNestedString(
  record: ApiRecord,
  parentKey: string,
  keys: string[]
): string {
  const parent = record[parentKey];

  if (!parent || typeof parent !== "object") {
    return "";
  }

  return getString(parent as ApiRecord, keys);
}

function normalizeSupplier(record: ApiRecord, index: number): Supplier {
  const firstName = getString(record, ["ownerFirstName", "firstName"]);
  const lastName = getString(record, ["ownerLastName", "lastName"]);

  const owner =
    getString(record, [
      "ownerFullName",
      "fullName",
      "ownerName",
      "contactName",
      "contactPerson",
    ]) ||
    `${firstName} ${lastName}`.trim() ||
    getNestedString(record, "owner", ["fullName", "name"]) ||
    getNestedString(record, "user", ["fullName", "name"]) ||
    "—";

  const address = record.address;

  const addressCity =
    address && typeof address === "object"
      ? getString(address as ApiRecord, ["city"])
      : "";

  return {
    id: Number(
      record.id ??
      record.supplierId ??
      record.userId ??
      index + 1
    ),
    name:
      getString(record, [
        "businessName",
        "companyName",
        "supplierName",
        "storeName",
        "tradingName",
        "name",
      ]) || "Unnamed supplier",
    ownerFullName: owner,
    city:
      getString(record, [
        "city",
        "businessCity",
        "location",
      ]) ||
      addressCity ||
      "—",
    status: getString(record, [
      "status",
      "approvalStatus",
      "verificationStatus",
    ], "UNKNOWN"),
    createdAt: getString(record, [
      "createdAt",
      "created_at",
      "registeredAt",
      "registrationDate",
      "dateCreated",
    ]),
  };
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
  loading,
}: {
  title: string;
  value: number | null;
  description: string;
  icon: React.ElementType;
  accent: string;
  loading?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <div className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {loading ? (
              <div className="h-9 w-20 animate-pulse rounded bg-slate-100" />
            ) : value === null ? (
              <span className="text-xl text-slate-400">{(title === "Total Customers" || title === "Total Bookings") ? "Unavailable" : "Not connected"}</span>
            ) : (
              formatNumber(value)
            )}
          </div>

          <p className="mt-2 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${accent}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

function RegistrationChart({
  salons,
  suppliers,
}: {
  salons: Salon[];
  suppliers: Supplier[];
}) {
  const salonCounts = getDailyCounts(salons);
  const supplierCounts = getDailyCounts(suppliers);

  const days = getLastSevenDays();

  const maxValue = Math.max(
    1,
    ...salonCounts,
    ...supplierCounts
  );

  const chartHeight = 150;
  const chartWidth = 620;
  const leftPadding = 35;
  const rightPadding = 15;
  const topPadding = 15;
  const bottomPadding = 25;

  const usableWidth = chartWidth - leftPadding - rightPadding;
  const usableHeight = chartHeight - topPadding - bottomPadding;

  const getPoints = (values: number[]) =>
    values
      .map((value, index) => {
        const x =
          leftPadding +
          (index / 6) * usableWidth;

        const y =
          topPadding +
          usableHeight -
          (value / maxValue) * usableHeight;

        return `${x},${y}`;
      })
      .join(" ");

  const salonPoints = getPoints(salonCounts);
  const supplierPoints = getPoints(supplierCounts);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">
            Registration activity
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Daily salon and supplier registrations over the last 7 days
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-2 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            Salons
          </span>

          <span className="flex items-center gap-2 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Suppliers
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-auto w-full"
          role="img"
          aria-label="Salon and supplier registration activity chart"
        >
          {[0, 1, 2, 3].map((line) => {
            const y =
              topPadding +
              (usableHeight / 3) * line;

            return (
              <g key={line}>
                <line
                  x1={leftPadding}
                  y1={y}
                  x2={chartWidth - rightPadding}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />

                <text
                  x={leftPadding - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94a3b8"
                >
                  {Math.ceil(maxValue - (maxValue / 3) * line)}
                </text>
              </g>
            );
          })}

          <polyline
            points={salonPoints}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={supplierPoints}
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {salonCounts.map((value, index) => {
            const x =
              leftPadding +
              (index / 6) * usableWidth;

            const y =
              topPadding +
              usableHeight -
              (value / maxValue) * usableHeight;

            return (
              <circle
                key={`salon-${index}`}
                cx={x}
                cy={y}
                r="4"
                fill="#4f46e5"
                stroke="white"
                strokeWidth="2"
              />
            );
          })}

          {supplierCounts.map((value, index) => {
            const x =
              leftPadding +
              (index / 6) * usableWidth;

            const y =
              topPadding +
              usableHeight -
              (value / maxValue) * usableHeight;

            return (
              <circle
                key={`supplier-${index}`}
                cx={x}
                cy={y}
                r="4"
                fill="#10b981"
                stroke="white"
                strokeWidth="2"
              />
            );
          })}

          {days.map(({ label }, index) => {
            const x =
              leftPadding +
              (index / 6) * usableWidth;

            return (
              <text
                key={label + index}
                x={x}
                y={chartHeight - 5}
                textAnchor="middle"
                fontSize="10"
                fill="#64748b"
              >
                {label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-3">
        <CircleStackIcon className="h-6 w-6 text-slate-400" />
      </div>

      <p className="text-sm font-medium text-slate-700">
        No records available
      </p>

      <p className="mt-1 max-w-xs text-xs text-slate-500">
        {message}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [salons, setSalons] = useState<Salon[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [bookingTotal, setBookingTotal] = useState<number | null>(null);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [customerTotal, setCustomerTotal] = useState<number | null>(null);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingSalons, setLoadingSalons] = useState(true);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);

  const [salonError, setSalonError] = useState("");
  const [supplierError, setSupplierError] = useState("");

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchDashboardData = useCallback(async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      window.location.href = "/";
      return;
    }

    const authorization = token.startsWith("Bearer ")
      ? token
      : `Bearer ${token}`;

    setLoadingBookings(true);
    setLoadingCustomers(true);
    setLoadingSalons(true);
    setLoadingSuppliers(true);

    setSalonError("");
    setSupplierError("");

    const headers = {
      Authorization: authorization,
      Accept: "application/json",
    };

    const fetchCollection = async (
      endpoint: string,
      label: string
    ): Promise<unknown> => {
      const response = await fetch(endpoint, {
        method: "GET",
        headers,
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error("AUTHENTICATION_ERROR");
      }

      if (!response.ok) {
        throw new Error(
          `Unable to retrieve ${label} (${response.status})`
        );
      }

      return response.json();
    };

    const results = await Promise.allSettled([
      fetchCollection("/api/auth/salon", "salons"),
      fetchCollection("/api/auth/supplier", "supplier"),
      fetchCollection("/api/auth/admin-customers", "customers"),
      fetchCollection("/api/auth/admin-bookings", "bookings"),
    ]);

    const bookingResult = results[3];
    const bookingSummary = bookingResult.status === "fulfilled" ? bookingResult.value : null;
    const bookingsCount = bookingSummary && typeof bookingSummary === "object" && "total" in bookingSummary
      ? bookingSummary.total : null;
    setBookingTotal(typeof bookingsCount === "number" && Number.isSafeInteger(bookingsCount) && bookingsCount >= 0
      ? bookingsCount : null);
    setLoadingBookings(false);

    const customerResult = results[2];
    const summary = customerResult.status === "fulfilled" ? customerResult.value : null;
    const count = summary && typeof summary === "object" && "total" in summary ? summary.total : null;
    setCustomerTotal(typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : null);
    setLoadingCustomers(false);

    const authFailed = results.slice(0, 2).some(
      (result) =>
        result.status === "rejected" &&
        result.reason instanceof Error &&
        result.reason.message === "AUTHENTICATION_ERROR"
    );

    if (authFailed) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminRefreshToken");
      localStorage.removeItem("adminData");

      window.location.href = "/";
      return;
    }

    if (results[0].status === "fulfilled") {
      const salonData = extractRecords(results[0].value);

      setSalons(
        salonData.map((record, index) => ({
          id: Number(record.id ?? record.salonId ?? index + 1),
          name: getString(record, ["name", "salonName", "businessName"], "Unnamed salon"),
          ownerFullName:
            getString(record, [
              "ownerFullName",
              "ownerName",
              "fullName",
              "contactName",
            ]) ||
            `${getString(record, ["ownerFirstName", "firstName"])} ${getString(record, ["ownerLastName", "lastName"])}`
              .trim(),
          city: getString(record, ["city", "businessCity"]),
          status: getString(record, ["status", "approvalStatus"], "UNKNOWN"),
          createdAt: getString(record, ["createdAt", "created_at", "registeredAt"]),
        }))
      );
    } else {
      console.error("Salon dashboard error:", results[0].reason);

      setSalonError(
        results[0].reason instanceof Error
          ? results[0].reason.message
          : "Failed to load salon data."
      );
    }

    if (results[1].status === "fulfilled") {
      const supplierData = extractRecords(results[1].value);

      console.log("Suppliers returned by API:", results[1].value);

      setSuppliers(
        supplierData.map((record, index) =>
          normalizeSupplier(record, index)
        )
      );
    } else {
      console.error("Supplier dashboard error:", results[1].reason);

      setSupplierError(
        results[1].reason instanceof Error
          ? results[1].reason.message
          : "Failed to load supplier data."
      );
    }

    if (
      results[0].status === "fulfilled" ||
      results[1].status === "fulfilled"
    ) {
      setLastUpdated(new Date());
    }

    setLoadingSalons(false);
    setLoadingSuppliers(false);
  }, []);

  useEffect(() => {
    const pending = window.setTimeout(fetchDashboardData, 0);
    return () => window.clearTimeout(pending);
  }, [fetchDashboardData]);

  const salonStats = useMemo(() => {
    const active = salons.filter(
      (salon) =>
        ["ACTIVE", "APPROVED"].includes(salon.status?.toUpperCase())
    ).length;

    const pending = salons.filter(
      (salon) =>
        ["PENDING", "PENDING_APPROVAL"].includes(salon.status?.toUpperCase())
    ).length;

    const rejected = salons.filter(
      (salon) =>
        salon.status?.toUpperCase() === "REJECTED"
    ).length;

    return {
      total: salons.length,
      active,
      pending,
      rejected,
    };
  }, [salons]);

  const supplierStats = useMemo(() => {
    const active = suppliers.filter(
      (supplier) =>
        ["ACTIVE", "APPROVED"].includes(supplier.status?.toUpperCase())
    ).length;

    const pending = suppliers.filter(
      (supplier) =>
        ["PENDING", "PENDING_APPROVAL"].includes(supplier.status?.toUpperCase())
    ).length;

    const rejected = suppliers.filter(
      (supplier) =>
        supplier.status?.toUpperCase() === "REJECTED"
    ).length;

    return {
      total: suppliers.length,
      active,
      pending,
      rejected,
    };
  }, [suppliers]);

  const recentRegistrations = useMemo<Registration[]>(() => {
    const salonRegistrations: Registration[] = salons.map(
      (salon) => ({
        id: salon.id,
        name: salon.name,
        type: "Salon",
        owner: salon.ownerFullName || "—",
        city: salon.city || "—",
        status: salon.status || "UNKNOWN",
        createdAt: salon.createdAt,
      })
    );

    const supplierRegistrations: Registration[] =
      suppliers.map((supplier) => ({
        id: supplier.id,
        name: supplier.name,
        type: "Supplier",
        owner: supplier.ownerFullName || "—",
        city: supplier.city || "—",
        status: supplier.status || "UNKNOWN",
        createdAt: supplier.createdAt,
      }));

    return [
      ...salonRegistrations,
      ...supplierRegistrations,
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 8);
  }, [salons, suppliers]);

  const newRegistrations = useMemo(() => {
    return [...salons, ...suppliers].filter((item) =>
      isWithinLastSevenDays(item.createdAt)
    ).length;
  }, [salons, suppliers]);

  const totalLoading = loadingSalons || loadingSuppliers || loadingCustomers || loadingBookings;

  const handleRefresh = () => {
    fetchDashboardData();
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Page heading */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-600">
                <span>Administration</span>
                <span className="text-slate-300">/</span>
                <span>Overview</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Platform Overview
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Monitor salons, suppliers and platform activity from one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {lastUpdated && (
                <div className="hidden text-right sm:block">
                  <p className="text-xs text-slate-400">
                    Last updated
                  </p>

                  <p className="text-xs font-medium text-slate-600">
                    {lastUpdated.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={totalLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowPathIcon
                  className={`h-4 w-4 ${
                    totalLoading ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Error states */}
          {salonError && (
            <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
              <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />

              <div>
                <p className="text-sm font-semibold text-rose-800">
                  Salon data could not be loaded
                </p>

                <p className="mt-1 text-sm text-rose-700">
                  {salonError}
                </p>              
                </div>
            </div>
          )}

          {supplierError && (
            <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
              <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />

              <div>
                <p className="text-sm font-semibold text-rose-800">
                  Supplier data could not be loaded
                </p>

                <p className="mt-1 text-sm text-rose-700">
                  {supplierError}
                </p>
              </div>
            </div>
          )}

          {/* Platform KPIs */}
          <section>
            <div className="mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Platform statistics
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Overall business performance
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Salons"
                value={salonStats.total}
                description="Registered salon businesses"
                icon={BuildingOffice2Icon}
                accent="bg-indigo-50 text-indigo-600"
                loading={loadingSalons}
              />

              <StatCard
                title="Total Suppliers"
                value={supplierStats.total}
                description="Registered supplier businesses"
                icon={TruckIcon}
                accent="bg-emerald-50 text-emerald-600"
                loading={loadingSuppliers}
              />

              <StatCard
                title="Total Customers"
                value={customerTotal}
                loading={loadingCustomers}
                description={customerTotal === null && !loadingCustomers ? "Unable to load customers. Try Refresh." : "Registered customer accounts"}
                icon={UsersIcon}
                accent="bg-sky-50 text-sky-600"
              />

              <StatCard
                title="Total Bookings"
                value={bookingTotal}
                loading={loadingBookings}
                description={bookingTotal === null && !loadingBookings ? "Unable to load bookings. Try Refresh." : "All salons, including cancelled bookings"}
                icon={CalendarDaysIcon}
                accent="bg-amber-50 text-amber-600"
              />
            </div>
          </section>

          {/* Secondary statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-50 p-2.5">
                  <CheckCircleIcon className="h-5 w-5 text-emerald-600" />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Active salons
                  </p>

                  <p className="text-xl font-semibold text-slate-900">
                    {loadingSalons ? "—" : formatNumber(salonStats.active)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-50 p-2.5">
                  <ClockIcon className="h-5 w-5 text-amber-600" />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Pending salon approvals
                  </p>

                  <p className="text-xl font-semibold text-slate-900">
                    {loadingSalons ? "—" : formatNumber(salonStats.pending)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-50 p-2.5">
                  <TruckIcon className="h-5 w-5 text-emerald-600" />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Active suppliers
                  </p>

                  <p className="text-xl font-semibold text-slate-900">
                    {loadingSuppliers ? "—" : formatNumber(supplierStats.active)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-violet-50 p-2.5">
                  <ArrowTrendingUpIcon className="h-5 w-5 text-violet-600" />
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    New registrations
                  </p>

                  <p className="text-xl font-semibold text-slate-900">
                    {totalLoading ? "—" : formatNumber(newRegistrations)}
                  </p>

                  <p className="text-[11px] text-slate-400">
                    Last 7 days · salons and suppliers
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Analytics */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="mb-5 flex items-center gap-2">
                <ChartBarIcon className="h-5 w-5 text-slate-500" />

                <h2 className="font-semibold text-slate-900">
                  Platform analytics
                </h2>
              </div>

              {totalLoading ? (
                <div className="h-48 animate-pulse rounded-lg bg-slate-50" />
              ) : (
                <RegistrationChart
                  salons={salons}
                  suppliers={suppliers}
                />
              )}
            </div>

            {/* Salon status overview */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <ChartBarIcon className="h-5 w-5 text-slate-500" />

                <h2 className="font-semibold text-slate-900">
                  Salon status overview
                </h2>
              </div>

              {loadingSalons ? (
                <div className="h-40 animate-pulse rounded-lg bg-slate-50" />
              ) : salons.length === 0 ? (
                <EmptyState message="Salon statistics will appear when registration data is available." />
              ) : (
                <div className="space-y-5">
                  {[
                    {
                      label: "Active",
                      value: salonStats.active,
                      color: "bg-emerald-500",
                    },
                    {
                      label: "Pending",
                      value: salonStats.pending,
                      color: "bg-amber-500",
                    },
                    {
                      label: "Rejected",
                      value: salonStats.rejected,
                      color: "bg-rose-500",
                    },
                  ].map((item) => {
                    const percentage =
                      (item.value / salonStats.total) * 100;

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-slate-600">
                            {item.label}
                          </span>

                          <span className="font-semibold text-slate-900">
                            {item.value}

                            <span className="ml-1 text-xs font-normal text-slate-400">
                              ({percentage.toFixed(0)}%)
                            </span>
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Total salons
                      </span>

                      <span className="text-lg font-bold text-slate-900">
                        {formatNumber(salonStats.total)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Supplier status overview */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <TruckIcon className="h-5 w-5 text-emerald-600" />

                  <h2 className="font-semibold text-slate-900">
                    Supplier status overview
                  </h2>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Registration and approval status of suppliers
                </p>
              </div>

              <Link
                href="/dashboard/suppliers"
                className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                Manage suppliers
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            {loadingSuppliers ? (
              <div className="h-24 animate-pulse rounded-lg bg-slate-50" />
            ) : supplierError ? (
              <EmptyState message="Supplier statistics are unavailable because the supplier service could not be reached." />
            ) : suppliers.length === 0 ? (
              <EmptyState message="Supplier statistics will appear when supplier registrations are available." />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Active suppliers",
                    value: supplierStats.active,
                    color: "text-emerald-600",
                    background: "bg-emerald-50",
                    icon: CheckCircleIcon,
                  },
                  {
                    label: "Pending suppliers",
                    value: supplierStats.pending,
                    color: "text-amber-600",
                    background: "bg-amber-50",
                    icon: ClockIcon,
                  },
                  {
                    label: "Rejected suppliers",
                    value: supplierStats.rejected,
                    color: "text-rose-600",
                    background: "bg-rose-50",
                    icon: XCircleIcon,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-lg border border-slate-100 p-4"
                  >
                    <div className={`rounded-lg p-3 ${item.background} ${item.color}`}>
                      <item.icon className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-1 text-xl font-semibold text-slate-900">
                        {formatNumber(item.value)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Business areas */}
          <section>
            <div className="mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Business management
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Manage the different areas of the Krownbraids platform
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Salon Management",
                  description: "Manage salon profiles and approvals.",
                  href: "/dashboard/salons",
                  icon: BuildingOffice2Icon,
                  color: "bg-indigo-50 text-indigo-600",
                },
                {
                  title: "Supplier Management",
                  description: "Manage suppliers and their registrations.",
                  href: "/dashboard/suppliers",
                  icon: TruckIcon,
                  color: "bg-emerald-50 text-emerald-600",
                },
                {
                  title: "Customer Management",
                  description: "View and manage platform customers.",
                  href: "/dashboard/customers",
                  icon: UsersIcon,
                  color: "bg-sky-50 text-sky-600",
                },
                {
                  title: "Booking Management",
                  description: "Monitor salon bookings and appointments.",
                  href: "/dashboard/bookings",
                  icon: CalendarDaysIcon,
                  color: "bg-amber-50 text-amber-600",
                },
                {
                  title: "Supplier Orders",
                  description: "Manage supplier orders and transactions.",
                  href: "/dashboard/orders",
                  icon: ShoppingBagIcon,
                  color: "bg-violet-50 text-violet-600",
                },
                {
                  title: "Admin Management",
                  description: "Manage platform administrators.",
                  href: "/dashboard/admins",
                  icon: ShieldCheckIcon,
                  color: "bg-rose-50 text-rose-600",
                },
                {
                  title: "Subscriptions",
                  description: "Manage plans and subscription activity.",
                  href: "/dashboard/subscriptions",
                  icon: ArrowTrendingUpIcon,
                  color: "bg-cyan-50 text-cyan-600",
                },
                {
                  title: "Platform Settings",
                  description: "Configure platform preferences.",
                  href: "/dashboard/settings",
                  icon: Cog6ToothIcon,
                  color: "bg-slate-100 text-slate-600",
                },
              ].map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className={`rounded-lg p-3 ${item.color}`}>
                      <item.icon className="h-6 w-6" />
                    </div>

                    <ArrowRightIcon className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                  </div>

                  <h3 className="mt-4 font-semibold text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    {item.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* Recent registrations */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Recent business registrations
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Latest salon and supplier registrations
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/dashboard/salons"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  View salons
                </Link>

                <Link
                  href="/dashboard/suppliers"
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  View suppliers
                </Link>
              </div>
            </div>

            {totalLoading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-12 animate-pulse rounded-lg bg-slate-50"
                  />
                ))}
              </div>
            ) : recentRegistrations.length === 0 ? (
              <EmptyState message="There are no recent registrations to display." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3 font-medium">Business</th>
                      <th className="px-5 py-3 font-medium">Type</th>
                      <th className="px-5 py-3 font-medium">Owner</th>
                      <th className="px-5 py-3 font-medium">Location</th>
                      <th className="px-5 py-3 font-medium">Registered</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {recentRegistrations.map((item, index) => (
                      <tr
                        key={`${item.type}-${item.id}-${index}`}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="font-medium text-slate-900">
                            {item.name}
                          </div>

                          <div className="text-xs text-slate-400">
                            ID: {item.id}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                              item.type === "Salon"
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {item.owner}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {item.city}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(item.status)}`}
                          >
                            {formatStatus(item.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row">
              <span>
                {recentRegistrations.length} recent registration
                {recentRegistrations.length !== 1 ? "s" : ""}
              </span>

              <span>
                {formatNumber(salons.length)} salons · {formatNumber(suppliers.length)} suppliers
              </span>
            </div>
          </section>

          {/* Footer */}
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row">
            <p>Krownbraids Platform Administration</p>

            <p>
              Dashboard data reflects connected services only.
            </p>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
