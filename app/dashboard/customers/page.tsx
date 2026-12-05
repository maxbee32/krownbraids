
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
  PhoneIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  ListBulletIcon,
  Squares2X2Icon,
  PlusIcon,
  UserGroupIcon,
  HeartIcon,
  ShoppingBagIcon,
  MapPinIcon,
  CalendarDaysIcon,
  XMarkIcon,
  FunnelIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";

// ─── Types ───────────────────────────────────────────────

type CustomerStatus = "Active" | "Inactive" | "New";

type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  location: string;
  status: CustomerStatus;
  bookings: number;
  totalSpent: string;
  joined: string;
  avatar: string;
  favoriteSalon: string;
  favoriteStyle: string;
};

type AlertType = "success" | "error" | "info";

type CustomerAlert = {
  type: AlertType;
  message: string;
};

// ─── Sample data ─────────────────────────────────────────

const initialCustomers: Customer[] = [
  {
    id: 1,
    name: "Ama Mensah",
    email: "ama@email.com",
    phone: "+44 20 1234 5678",
    location: "London, UK",
    status: "Active",
    bookings: 12,
    totalSpent: "£1,450",
    joined: "2026-01-15",
    avatar: "A",
    favoriteSalon: "Divine Braids",
    favoriteStyle: "Box Braids",
  },
  {
    id: 2,
    name: "Esi Osei",
    email: "esi@email.com",
    phone: "+44 121 234 5678",
    location: "Birmingham, UK",
    status: "Active",
    bookings: 8,
    totalSpent: "£980",
    joined: "2026-02-20",
    avatar: "E",
    favoriteSalon: "Royal Twist",
    favoriteStyle: "Knotless Braids",
  },
  {
    id: 3,
    name: "Nana Adwoa",
    email: "nana@email.com",
    phone: "+44 161 345 6789",
    location: "Manchester, UK",
    status: "New",
    bookings: 3,
    totalSpent: "£420",
    joined: "2026-08-01",
    avatar: "N",
    favoriteSalon: "Braids & Beauty",
    favoriteStyle: "Goddess Braids",
  },
  {
    id: 4,
    name: "Abena Kumi",
    email: "abena@email.com",
    phone: "+44 113 456 7890",
    location: "Leeds, UK",
    status: "Inactive",
    bookings: 5,
    totalSpent: "£560",
    joined: "2025-12-10",
    avatar: "A",
    favoriteSalon: "Krown Braids",
    favoriteStyle: "Crochet Braids",
  },
  {
    id: 5,
    name: "Akua Serwaa",
    email: "akua@email.com",
    phone: "+44 141 567 8901",
    location: "Glasgow, UK",
    status: "Active",
    bookings: 15,
    totalSpent: "£2,340",
    joined: "2025-11-05",
    avatar: "A",
    favoriteSalon: "Ghanaian Styles",
    favoriteStyle: "Sisterlocks",
  },
  {
    id: 6,
    name: "Kwame Mensah",
    email: "kwame@email.com",
    phone: "+44 20 9876 5432",
    location: "London, UK",
    status: "Active",
    bookings: 7,
    totalSpent: "£890",
    joined: "2026-03-10",
    avatar: "K",
    favoriteSalon: "Divine Braids",
    favoriteStyle: "Faux Locs",
  },
  {
    id: 7,
    name: "Adwoa Owusu",
    email: "adwoa@email.com",
    phone: "+44 161 456 7890",
    location: "Manchester, UK",
    status: "New",
    bookings: 2,
    totalSpent: "£250",
    joined: "2026-08-05",
    avatar: "A",
    favoriteSalon: "Braids & Beauty",
    favoriteStyle: "Butterfly Locs",
  },
];

// ─── Helpers ────────────────────────────────────────────

const statusStyles: Record<CustomerStatus, string> = {
  Active: "border-[#C6DDD0] bg-[#F2F8F4] text-[#1B5C3B]",
  New: "border-indigo-200 bg-indigo-50 text-indigo-700",
  Inactive: "border-[#EBC9C4] bg-[#FBF2F1] text-[#7E1D13]",
};

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const getAlertStyles = (type: AlertType) => {
  switch (type) {
    case "success":
      return "border-[#C6DDD0] bg-[#F2F8F4] text-[#1B5C3B]";
    case "info":
      return "border-indigo-200 bg-indigo-50 text-indigo-700";
    default:
      return "border-[#EBC9C4] bg-[#FBF2F1] text-[#7E1D13]";
  }
};

// ─── Component ───────────────────────────────────────────

const CustomerAvatar = ({
  customer,
  size = "md",
}: {
  customer: Customer;
  size?: "sm" | "md" | "lg";
}) => {
  const sizes = {
    sm: "h-9 w-9 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-14 w-14 text-lg",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-semibold text-indigo-600 ${sizes[size]}`}
    >
      {customer.avatar || getInitials(customer.name)}
    </div>
  );
};

const StatusBadge = ({ status }: { status: CustomerStatus }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusStyles[status]}`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        status === "Active"
          ? "bg-[#1B5C3B]"
          : status === "New"
            ? "bg-indigo-600"
            : "bg-[#7E1D13]"
      }`}
    />
    {status}
  </span>
);

export default function CustomersPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [alert, setAlert] = useState<CustomerAlert | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );

  // ─── Authentication ──────────────────────────────────

  useEffect(() => {
    const pending = window.setTimeout(() => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        window.location.replace("/");
        return;
      }

      setLoading(false);
    }, 0);
    return () => window.clearTimeout(pending);
  }, []);

  // ─── Notifications ───────────────────────────────────

  const showAlert = useCallback((type: AlertType, message: string) => {
    setAlert({ type, message });
  }, []);

  useEffect(() => {
    if (!alert) return;

    const timeout = window.setTimeout(() => {
      setAlert(null);
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [alert]);

  // ─── Refresh ────────────────────────────────────────
  // Sample data is currently local. Replace this with an API
  // request when the customer endpoint is available.

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      showAlert("success", "Customer list refreshed.");
    } catch {
      showAlert("error", "Unable to refresh customers.");
    } finally {
      setRefreshing(false);
    }
  };

  // ─── Delete ─────────────────────────────────────────

  const confirmDelete = () => {
    if (!deleteTarget) return;

    const customerName = deleteTarget.name;

    setCustomers((previous) =>
      previous.filter((customer) => customer.id !== deleteTarget.id)
    );

    setDeleteTarget(null);
    showAlert("success", `${customerName} was removed from this list.`);
  };

  // ─── Filtering ──────────────────────────────────────

  const filteredCustomers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        !query ||
        [
          customer.name,
          customer.email,
          customer.phone,
          customer.location,
          customer.favoriteSalon,
          customer.favoriteStyle,
        ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        filterStatus === "All" || customer.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchTerm, filterStatus]);

  // ─── Statistics ─────────────────────────────────────

  const stats = useMemo(() => {
    const active = customers.filter((c) => c.status === "Active").length;
    const newCustomers = customers.filter((c) => c.status === "New").length;
    const inactive = customers.filter((c) => c.status === "Inactive").length;

    const totalBookings = customers.reduce(
      (sum, customer) => sum + customer.bookings,
      0
    );

    return {
      total: customers.length,
      active,
      new: newCustomers,
      inactive,
      bookings: totalBookings,
    };
  }, [customers]);

  // ─── Loading ────────────────────────────────────────

  if (loading) {
    return (
      <DashboardLayout title="Customers">
        <div className="flex min-h-[55vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#E3DDD5] border-t-indigo-600" />
            <p className="text-sm text-[#6B6470]">
              Preparing customer workspace...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // ─── Shared Customer Avatar ─────────────────────────



  // ─── Status Badge ───────────────────────────────────



  // ─── Customer Actions ───────────────────────────────

  const CustomerActions = ({ customer }: { customer: Customer }) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setSelectedCustomer(customer)}
        title="View customer"
        aria-label={`View ${customer.name}`}
        className="rounded-lg border border-[#E3DDD5] p-2 text-[#6B6470] transition hover:bg-[#F6F3EE] hover:text-[#1C1A1F]"
      >
        <EyeIcon className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() =>
          showAlert(
            "info",
            "Customer editing will be available when the API is connected."
          )
        }
        title="Edit customer"
        aria-label={`Edit ${customer.name}`}
        className="rounded-lg border border-[#E3DDD5] p-2 text-[#6B6470] transition hover:bg-[#F6F3EE] hover:text-[#1C1A1F]"
      >
        <PencilSquareIcon className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => setDeleteTarget(customer)}
        title="Delete customer"
        aria-label={`Delete ${customer.name}`}
        className="rounded-lg border border-[#EBC9C4] bg-[#FBF2F1] p-2 text-[#7E1D13] transition hover:bg-[#F5E2DF]"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <DashboardLayout
      title="Customers"
      description="Manage customer accounts, relationships and booking activity."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E3DDD5] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#6B6470] transition hover:bg-[#F6F3EE] disabled:opacity-60"
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <div className="flex items-center rounded-lg border border-[#E3DDD5] bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`rounded-md p-2 transition ${
                viewMode === "grid"
                  ? "bg-indigo-600 text-white"
                  : "text-[#8C8580] hover:bg-[#F6F3EE]"
              }`}
            >
              <Squares2X2Icon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`rounded-md p-2 transition ${
                viewMode === "list"
                  ? "bg-indigo-600 text-white"
                  : "text-[#8C8580] hover:bg-[#F6F3EE]"
              }`}
            >
              <ListBulletIcon className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2.5 text-sm font-medium text-white opacity-60"
          >
            <PlusIcon className="h-4 w-4" />
            Add Customer
          </button>
        </div>
      }
    >
      <div className="min-h-screen bg-slate-50">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">

          {/* ─── Alert ─────────────────────────────────── */}

          {alert && (
            <div
              role="status"
              className={`flex items-center gap-3 rounded-xl border p-3.5 ${getAlertStyles(
                alert.type
              )}`}
            >
              {alert.type === "success" ? (
                <CheckCircleIcon className="h-5 w-5 shrink-0" />
              ) : (
                <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
              )}

              <p className="flex-1 text-[13px] font-medium">
                {alert.message}
              </p>

              <button
                type="button"
                onClick={() => setAlert(null)}
                aria-label="Dismiss notification"
                className="rounded p-1 opacity-60 transition hover:opacity-100"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* ─── Overview ──────────────────────────────── */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl border border-[#E3DDD5] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8C8580]">
                    Total Customers
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1C1A1F]">
                    {stats.total.toLocaleString("en-GB")}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Registered accounts
                  </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <UsersIcon className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E3DDD5] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8C8580]">
                    Active Customers
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1B5C3B]">
                    {stats.active}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Currently active
                  </p>
                </div>

                <div className="rounded-xl bg-[#F2F8F4] p-3 text-[#1B5C3B]">
                  <CheckCircleIcon className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E3DDD5] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8C8580]">
                    New Customers
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-indigo-700">
                    {stats.new}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Recently registered
                  </p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <UserGroupIcon className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E3DDD5] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8C8580]">
                    Total Bookings
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1C1A1F]">
                    {stats.bookings.toLocaleString("en-GB")}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Across listed customers
                  </p>
                </div>

                <div className="rounded-xl bg-[#F6F3EE] p-3 text-[#6B6470]">
                  <CalendarDaysIcon className="h-5 w-5" />
                </div>
              </div>
            </div>

          </div>

          {/* ─── Customer Directory ────────────────────── */}

          <div className="overflow-hidden rounded-xl border border-[#E3DDD5] bg-white">

            {/* Directory heading */}

            <div className="flex flex-col gap-3 border-b border-[#E3DDD5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#1C1A1F]">
                  Customer Directory
                </h2>
                <p className="mt-1 text-[12px] text-[#8C8580]">
                  Browse and manage registered customers.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#6B6470]">
                <span className="h-2 w-2 rounded-full bg-[#1B5C3B]" />
                {filteredCustomers.length} of {customers.length} customers
              </div>
            </div>

            {/* Search and filters */}

            <div className="flex flex-col gap-4 border-b border-[#E3DDD5] bg-[#FDFCFA] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="relative w-full lg:max-w-md">
                <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39C93]" />

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search name, email, phone, salon..."
                  className="w-full rounded-lg border border-[#E3DDD5] bg-white py-2.5 pl-10 pr-4 text-[13px] text-[#1C1A1F] outline-none transition placeholder:text-[#A39C93] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A39C93] hover:text-[#1C1A1F]"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="mr-1 flex items-center gap-1.5 text-xs font-medium text-[#8C8580]">
                  <FunnelIcon className="h-4 w-4" />
                  Status
                </div>

                {["All", "Active", "New", "Inactive"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    aria-pressed={filterStatus === status}
                    className={`rounded-lg border px-3 py-2 text-[12px] font-semibold transition ${
                      filterStatus === status
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-[#E3DDD5] bg-white text-[#6B6470] hover:bg-[#F6F3EE]"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* ─── Grid view ───────────────────────────── */}

            {viewMode === "grid" && filteredCustomers.length > 0 && (
              <div className="grid gap-0 sm:grid-cols-2 xl:grid-cols-3">
                {filteredCustomers.map((customer, index) => (
                  <div
                    key={customer.id}
                    className={`flex flex-col justify-between p-5 transition-colors hover:bg-[#FDFCFA] ${
                      index % 3 !== 0 ? "xl:border-l" : ""
                    } border-b border-[#E3DDD5]`}
                  >
                    <div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <CustomerAvatar customer={customer} />

                          <div className="min-w-0">
                            <h3 className="truncate text-[14px] font-semibold text-[#1C1A1F]">
                              {customer.name}
                            </h3>
                            <p className="mt-0.5 truncate text-[12px] text-[#8C8580]">
                              Customer #{String(customer.id).padStart(4, "0")}
                            </p>
                          </div>
                        </div>

                        <StatusBadge status={customer.status} />
                      </div>

                      <div className="mt-5 space-y-3">

                        <div className="flex items-center gap-2.5 text-[12px] text-[#6B6470]">
                          <EnvelopeIcon className="h-4 w-4 shrink-0 text-[#A39C93]" />
                          <span className="truncate">{customer.email}</span>
                        </div>

                        <div className="flex items-center gap-2.5 text-[12px] text-[#6B6470]">
                          <PhoneIcon className="h-4 w-4 shrink-0 text-[#A39C93]" />
                          <span>{customer.phone}</span>
                        </div>

                        <div className="flex items-center gap-2.5 text-[12px] text-[#6B6470]">
                          <MapPinIcon className="h-4 w-4 shrink-0 text-[#A39C93]" />
                          <span className="truncate">{customer.location}</span>
                        </div>

                      </div>

                      <div className="mt-4 rounded-lg border border-[#EDE8E1] bg-[#FDFCFA] p-3">

                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#A39C93]">
                          <HeartIcon className="h-3.5 w-3.5" />
                          Favourite Salon
                        </div>

                        <p className="mt-1 text-[13px] font-medium text-[#1C1A1F]">
                          {customer.favoriteSalon}
                        </p>

                        <div className="mt-2 flex items-center gap-2 text-[12px] text-[#6B6470]">
                          <ShoppingBagIcon className="h-3.5 w-3.5 text-[#A39C93]" />
                          {customer.favoriteStyle}
                        </div>

                      </div>

                    </div>

                    {/* Customer metrics */}

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E3DDD5] pt-4">

                      <div>
                        <p className="text-[11px] font-medium text-[#A39C93]">
                          BOOKINGS
                        </p>
                        <p className="mt-1 text-[16px] font-semibold text-[#1C1A1F]">
                          {customer.bookings}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-medium text-[#A39C93]">
                          TOTAL SPENT
                        </p>
                        <p className="mt-1 text-[16px] font-semibold text-[#1B5C3B]">
                          {customer.totalSpent}
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-[11px] text-[#A39C93]">
                        Joined {formatDate(customer.joined)}
                      </p>

                      <CustomerActions customer={customer} />
                    </div>

                  </div>
                ))}
              </div>
            )}

            {/* ─── Table view ──────────────────────────── */}

            {viewMode === "list" && filteredCustomers.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-b border-[#E3DDD5] bg-[#FDFCFA] text-left text-[10px] font-semibold uppercase tracking-wider text-[#8C8580]">
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Contact</th>
                      <th className="px-5 py-4">Location</th>
                      <th className="px-5 py-4">Bookings</th>
                      <th className="px-5 py-4">Total Spent</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="border-b border-[#E3DDD5] last:border-0 transition-colors hover:bg-[#FDFCFA]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <CustomerAvatar customer={customer} size="sm" />

                            <div>
                              <p className="text-[13px] font-semibold text-[#1C1A1F]">
                                {customer.name}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#A39C93]">
                                Joined {formatDate(customer.joined)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-[12px] text-[#1C1A1F]">
                            {customer.email}
                          </p>
                          <p className="mt-1 text-[11px] text-[#8C8580]">
                            {customer.phone}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-[12px] text-[#6B6470]">
                          {customer.location}
                        </td>

                        <td className="px-5 py-4 text-[13px] font-semibold text-[#1C1A1F]">
                          {customer.bookings}
                        </td>

                        <td className="px-5 py-4 text-[13px] font-semibold text-[#1B5C3B]">
                          {customer.totalSpent}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={customer.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <CustomerActions customer={customer} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* ─── Empty state ─────────────────────────── */}

            {filteredCustomers.length === 0 && (
              <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                  <UserGroupIcon className="h-8 w-8 text-indigo-600" />
                </div>

                <h3 className="mt-5 text-[15px] font-semibold text-[#1C1A1F]">
                  No customers found
                </h3>

                <p className="mt-1 max-w-sm text-[13px] text-[#8C8580]">
                  We couldn&apos;t find any customers matching your current search
                  or filters.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setFilterStatus("All");
                  }}
                  className="mt-5 rounded-lg border border-[#E3DDD5] px-4 py-2 text-[12px] font-semibold text-[#6B6470] transition hover:bg-[#F6F3EE]"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* ─── Footer ──────────────────────────────── */}

            {filteredCustomers.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-[#E3DDD5] bg-[#FDFCFA] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-[#8C8580]">
                  Showing{" "}
                  <span className="font-semibold text-[#1C1A1F]">
                    {filteredCustomers.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-[#1C1A1F]">
                    {customers.length}
                  </span>{" "}
                  customers
                </p>

                <p className="text-[11px] text-[#A39C93]">
                  Customer directory
                </p>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* ─── Customer Details Modal ───────────────────── */}

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17141A]/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E3DDD5] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E3DDD5] px-6 py-4">
              <div>
                <h3
                  id="customer-details-title"
                  className="text-[16px] font-semibold text-[#1C1A1F]"
                >
                  Customer Details
                </h3>
                <p className="mt-0.5 text-[12px] text-[#8C8580]">
                  Customer profile and activity
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
                className="rounded-lg p-2 text-[#8C8580] transition hover:bg-[#F6F3EE] hover:text-[#1C1A1F]"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4">
                <CustomerAvatar customer={selectedCustomer} size="lg" />

                <div className="min-w-0">
                  <h4 className="text-lg font-semibold text-[#1C1A1F]">
                    {selectedCustomer.name}
                  </h4>
                  <p className="mt-1 text-[12px] text-[#8C8580]">
                    Customer #{String(selectedCustomer.id).padStart(4, "0")}
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={selectedCustomer.status} />
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E3DDD5] bg-[#FDFCFA] p-4">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#8C8580]">
                    Total Bookings
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[#1C1A1F]">
                    {selectedCustomer.bookings}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E3DDD5] bg-[#FDFCFA] p-4">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#8C8580]">
                    Total Spent
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[#1B5C3B]">
                    {selectedCustomer.totalSpent}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#A39C93]">
                    Contact Information
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <EnvelopeIcon className="h-4 w-4 text-[#A39C93]" />
                      {selectedCustomer.email}
                    </div>

                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <PhoneIcon className="h-4 w-4 text-[#A39C93]" />
                      {selectedCustomer.phone}
                    </div>

                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <MapPinIcon className="h-4 w-4 text-[#A39C93]" />
                      {selectedCustomer.location}
                    </div>

                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <CalendarDaysIcon className="h-4 w-4 text-[#A39C93]" />
                      Joined {formatDate(selectedCustomer.joined)}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E3DDD5] pt-4">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#A39C93]">
                    Preferences
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <HeartIcon className="h-4 w-4 text-indigo-600" />
                      Favourite salon: {selectedCustomer.favoriteSalon}
                    </div>

                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <ShoppingBagIcon className="h-4 w-4 text-indigo-600" />
                      Favourite style: {selectedCustomer.favoriteStyle}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-indigo-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Modal ────────────────── */}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17141A]/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-customer-title"
            className="w-full max-w-md rounded-2xl border border-[#E3DDD5] bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBF2F1] text-[#7E1D13]">
              <TrashIcon className="h-6 w-6" />
            </div>

            <h3
              id="delete-customer-title"
              className="mt-5 text-[17px] font-semibold text-[#1C1A1F]"
            >
              Delete Customer
            </h3>

            <p className="mt-2 text-[13px] leading-6 text-[#6B6470]">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-[#1C1A1F]">
                {deleteTarget.name}
              </span>{" "}
              from the customer directory? This action cannot be undone.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-lg border border-[#E3DDD5] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#6B6470] transition hover:bg-[#F6F3EE]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 rounded-lg bg-[#7E1D13] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#5C150D]"
              >
                Delete Customer
              </button>
            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}
