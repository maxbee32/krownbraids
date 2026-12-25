
"use client";

import { useEffect, useState } from "react";
import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  EyeIcon,
  PhoneIcon,
  EnvelopeIcon,
  ArrowPathIcon,
  ListBulletIcon,
  Squares2X2Icon,
  UserGroupIcon,
  CalendarDaysIcon,
  XMarkIcon,
  FunnelIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";
type CustomerStatus = "Active" | "Inactive" | "Pending";

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: CustomerStatus;
  joined: string;
  verified: boolean;
};

const statusStyles: Record<CustomerStatus, string> = {
  Active: "border-[#C6DDD0] bg-[#F2F8F4] text-[#1B5C3B]",
  Pending: "border-indigo-200 bg-indigo-50 text-indigo-700",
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
      {getInitials(customer.name)}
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
          : status === "Pending"
            ? "bg-indigo-600"
            : "bg-[#7E1D13]"
      }`}
    />
    {status}
  </span>
);
type Directory = {
  stats: { total: number; active: number; pending: number; inactive: number };
  matches: number;
  items: Customer[];
};

export default function CustomersPage() {
  const [searchTerm, setSearch] = useState("");
  const [filterStatus, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [response, setResponse] = useState<{ key: string; data?: Directory; error?: string } | null>(null);
  const key = JSON.stringify([searchTerm, filterStatus, page, refresh]);
  const current = response?.key === key ? response : null;
  const refreshing = !current;
  const stats = current?.data?.stats;
  const filteredCustomers = current?.data?.items ?? [];
  const matches = current?.data?.matches ?? 0;

  function setSearchTerm(value: string) { setSearch(value); setPage(0); }
  function setFilterStatus(value: string) { setFilter(value); setPage(0); }
  function handleRefresh() { setRefresh(n => n + 1); setPage(0); }

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const token = localStorage.getItem("adminToken");
      if (!token) { window.location.replace("/"); return; }
      try {
        const res = await fetch("/api/auth/admin-customers", {
          method: "POST",
          headers: {
            Authorization: token.startsWith("Bearer ") ? token : "Bearer " + token,
            "Content-Type": "application/json",
          },
          cache: "no-store",
          body: JSON.stringify({ query: searchTerm, status: filterStatus, page }),
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!res.ok) {
          setResponse({ key, error: res.status === 403 ? "Super admin access required."
            : res.status === 401 ? "Please sign in again." : "Unable to load customers. Try Refresh." });
          return;
        }
        const data: Directory = await res.json();
        if (controller.signal.aborted) return;
        if (page && !data.items.length) { setPage(0); return; }
        setResponse({ key, data });
      } catch {
        if (!controller.signal.aborted) setResponse({ key, error: "Unable to load customers. Try Refresh." });
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [key, page, searchTerm, filterStatus]);

  function viewCustomer(customer: Customer) {
    return (
      <button type="button" onClick={() => setSelectedCustomer(customer)}
        aria-label={`View ${customer.name}`}
        className="rounded-lg border border-[#E3DDD5] p-2 text-[#6B6470] hover:bg-indigo-50">
        <EyeIcon className="h-4 w-4" />
      </button>
    );
  }
  return (
    <DashboardLayout
      title="Customers"
      description="Review registered customers and account status."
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

        </div>
      }
    >
      <div className="min-h-screen bg-slate-50">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">

          {current?.error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">{current.error}</p>}
          {refreshing && <p role="status" className="text-sm text-slate-500">Loading customers…</p>}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl border border-[#E3DDD5] bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#8C8580]">
                    Total Customers
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1C1A1F]">
                    {stats?.total.toLocaleString("en-GB") ?? "—"}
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
                    {stats?.active ?? "—"}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Verified and enabled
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
                    Pending verification
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-indigo-700">
                    {stats?.pending ?? "—"}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Awaiting email verification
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
                    Inactive customers
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1C1A1F]">
                    {stats?.inactive ?? "—"}
                  </p>
                  <p className="mt-1 text-xs text-[#8C8580]">
                    Locked or disabled
                  </p>
                </div>

                <div className="rounded-xl bg-[#F6F3EE] p-3 text-[#6B6470]">
                  <CalendarDaysIcon className="h-5 w-5" />
                </div>
              </div>
            </div>

          </div>

          <div className="overflow-hidden rounded-xl border border-[#E3DDD5] bg-white">

            <div className="flex flex-col gap-3 border-b border-[#E3DDD5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#1C1A1F]">
                  Customer Directory
                </h2>
                <p className="mt-1 text-[12px] text-[#8C8580]">
                  Browse registered customers.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#6B6470]">
                <span className="h-2 w-2 rounded-full bg-[#1B5C3B]" />
                {filteredCustomers.length} of {matches} customers
              </div>
            </div>

            <div className="flex flex-col gap-4 border-b border-[#E3DDD5] bg-[#FDFCFA] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="relative w-full lg:max-w-md">
                <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39C93]" />

                <input
                  type="search" maxLength={150}
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search name, email or phone"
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

                {["All", "Active", "Pending", "Inactive"].map((status) => (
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
                          <span>{customer.phone || "No phone on file"}</span>
                        </div>

                      </div>

                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-[11px] text-[#A39C93]">
                        Joined {formatDate(customer.joined)}
                      </p>

                      {viewCustomer(customer)}
                    </div>

                  </div>
                ))}
              </div>
            )}

            {viewMode === "list" && filteredCustomers.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-b border-[#E3DDD5] bg-[#FDFCFA] text-left text-[10px] font-semibold uppercase tracking-wider text-[#8C8580]">
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Contact</th>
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
                            {customer.phone || "No phone on file"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={customer.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            {viewCustomer(customer)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {current?.data && filteredCustomers.length === 0 && (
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

            {matches > 0 && (
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 px-5 py-4 text-sm">
                <button type="button" disabled={!page} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Previous</button>
                <span>Page {page + 1} of {Math.ceil(matches / 24)}</span>
                <button type="button" disabled={(page + 1) * 24 >= matches} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Next</button>
              </div>
            )}
          </div>

        </div>
      </div>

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
                      {selectedCustomer.phone || "No phone on file"}
                    </div>

                    <div className="flex items-center gap-3 text-[13px] text-[#6B6470]">
                      <CalendarDaysIcon className="h-4 w-4 text-[#A39C93]" />
                      Joined {formatDate(selectedCustomer.joined)}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-600">{selectedCustomer.verified ? "Email verified" : "Email unverified"}</p>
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

    </DashboardLayout>
  );
}
