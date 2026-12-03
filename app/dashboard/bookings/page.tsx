
"use client";

import { useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  CurrencyPoundIcon,
  FunnelIcon,
  EyeIcon,
  PencilSquareIcon,
  EllipsisHorizontalIcon,
  ArrowPathIcon,
  UserIcon,
  BuildingStorefrontIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";

type BookingStatus =
  | "Confirmed"
  | "Pending"
  | "Completed"
  | "Cancelled";

type Booking = {
  id: string;
  customer: string;
  email: string;
  salon: string;
  service: string;
  date: string;
  time: string;
  amount: number;
  status: BookingStatus;
};

const allBookings: Booking[] = [
  {
    id: "KB-2026-001",
    customer: "Ama Mensah",
    email: "ama.mensah@example.com",
    salon: "Krown Braids Accra",
    service: "Knotless Braids",
    date: "2026-11-22",
    time: "10:00 AM",
    amount: 180,
    status: "Confirmed",
  },
  {
    id: "KB-2026-002",
    customer: "Abena Owusu",
    email: "abena.owusu@example.com",
    salon: "Beauty by Nana",
    service: "Boho Braids",
    date: "2026-11-22",
    time: "11:30 AM",
    amount: 220,
    status: "Pending",
  },
  {
    id: "KB-2026-003",
    customer: "Akosua Boateng",
    email: "akosua.boateng@example.com",
    salon: "Krown Braids Accra",
    service: "Cornrows",
    date: "2026-11-21",
    time: "09:00 AM",
    amount: 100,
    status: "Completed",
  },
  {
    id: "KB-2026-004",
    customer: "Esi Asante",
    email: "esi.asante@example.com",
    salon: "Braids & Beyond",
    service: "Goddess Braids",
    date: "2026-11-21",
    time: "02:00 PM",
    amount: 250,
    status: "Cancelled",
  },
  {
    id: "KB-2026-005",
    customer: "Adwoa Addo",
    email: "adwoa.addo@example.com",
    salon: "Beauty by Nana",
    service: "Passion Twists",
    date: "2026-11-23",
    time: "01:00 PM",
    amount: 160,
    status: "Confirmed",
  },
  {
    id: "KB-2026-006",
    customer: "Yaa Asiedu",
    email: "yaa.asiedu@example.com",
    salon: "Krown Braids Accra",
    service: "Box Braids",
    date: "2026-11-24",
    time: "09:30 AM",
    amount: 200,
    status: "Pending",
  },
];

const statusStyles: Record<BookingStatus, string> = {
  Confirmed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-100 text-amber-700 border-amber-200",
  Completed: "bg-sky-100 text-sky-700 border-sky-200",
  Cancelled: "bg-rose-100 text-rose-700 border-rose-200",
};

const filters = [
  "All",
  "Confirmed",
  "Pending",
  "Completed",
  "Cancelled",
] as const;

type BookingFilter = (typeof filters)[number];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconStyle: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-lg p-3 ${iconStyle}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<BookingFilter>("All");

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const counts = useMemo(() => {
    return {
      All: allBookings.length,
      Confirmed: allBookings.filter(
        (booking) => booking.status === "Confirmed"
      ).length,
      Pending: allBookings.filter(
        (booking) => booking.status === "Pending"
      ).length,
      Completed: allBookings.filter(
        (booking) => booking.status === "Completed"
      ).length,
      Cancelled: allBookings.filter(
        (booking) => booking.status === "Cancelled"
      ).length,
    };
  }, []);

  const filteredBookings = useMemo(() => {
    const query = search.toLowerCase().trim();

    return allBookings.filter((booking) => {
      const matchesFilter =
        activeFilter === "All" ||
        booking.status === activeFilter;

      const matchesSearch =
        booking.id.toLowerCase().includes(query) ||
        booking.customer.toLowerCase().includes(query) ||
        booking.email.toLowerCase().includes(query) ||
        booking.salon.toLowerCase().includes(query) ||
        booking.service.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [search, activeFilter]);

  const totalRevenue = allBookings
    .filter((booking) => booking.status === "Completed")
    .reduce((total, booking) => total + booking.amount, 0);

  return (
    <DashboardLayout
      title="Bookings"
      description="Monitor and manage salon appointments across the platform."
    >
      <div className="min-h-screen bg-slate-50">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Page heading */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                Booking Management
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                View, track and manage customer appointments.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <ArrowPathIcon className="h-4 w-4" />
                Reset filters
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
              >
                <PlusIcon className="h-4 w-4" />
                New booking
              </button>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total bookings"
              value={counts.All}
              description="All recorded appointments"
              icon={CalendarDaysIcon}
              iconStyle="bg-indigo-50 text-indigo-600"
            />

            <SummaryCard
              title="Confirmed bookings"
              value={counts.Confirmed}
              description="Appointments confirmed"
              icon={CheckCircleIcon}
              iconStyle="bg-emerald-50 text-emerald-600"
            />

            <SummaryCard
              title="Pending bookings"
              value={counts.Pending}
              description="Awaiting confirmation"
              icon={ClockIcon}
              iconStyle="bg-amber-50 text-amber-600"
            />

            <SummaryCard
              title="Completed revenue"
              value={formatCurrency(totalRevenue)}
              description="From completed bookings"
              icon={CurrencyPoundIcon}
              iconStyle="bg-sky-50 text-sky-600"
            />
          </div>

          {/* Booking table container */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* Table header */}
            <div className="border-b border-slate-200 p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    All bookings
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Manage appointments and booking statuses.
                  </p>
                </div>

                <div className="relative w-full lg:max-w-sm">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search bookings..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Status filters */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <div className="mr-2 flex items-center gap-2 text-sm text-slate-500">
                  <FunnelIcon className="h-4 w-4" />
                  Status:
                </div>

                {filters.map((filter) => {
                  const isActive = activeFilter === filter;

                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        isActive
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {filter}
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {counts[filter]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Booking
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Customer
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Salon & service
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Appointment
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Amount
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
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="transition hover:bg-slate-50"
                    >
                      {/* Booking ID */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="text-sm font-semibold text-indigo-600">
                          {booking.id}
                        </span>
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                            {getInitials(booking.customer)}
                          </div>

                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              {booking.customer}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {booking.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Salon */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-2">
                          <BuildingStorefrontIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          <div>
                            <p className="text-sm font-medium text-slate-800">
                              {booking.salon}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {booking.service}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Appointment */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {formatDate(booking.date)}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {booking.time}
                        </p>
                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="text-sm font-semibold text-slate-900">
                          {formatCurrency(booking.amount)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${
                            statusStyles[booking.status]
                          }`}
                        >
                          <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
                          {booking.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="View booking"
                            onClick={() => setSelectedBooking(booking)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            title="Edit booking"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            title="More options"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <EllipsisHorizontalIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {/* Empty state */}
                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                          <CalendarDaysIcon className="h-6 w-6 text-slate-400" />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-slate-900">
                          No bookings found
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Try changing your search or status filter.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setSearch("");
                            setActiveFilter("All");
                          }}
                          className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                          Clear filters
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table footer */}
            <div className="flex flex-col justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredBookings.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {allBookings.length}
                </span>{" "}
                bookings
              </p>

              <p className="text-xs text-slate-400">
                Booking management
              </p>
            </div>
          </div>

          {/* Booking details modal */}
          {selectedBooking && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
              onClick={() => setSelectedBooking(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="booking-modal-title"
                className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-start justify-between border-b border-slate-200 p-5">
                  <div>
                    <h2
                      id="booking-modal-title"
                      className="text-lg font-semibold text-slate-900"
                    >
                      Booking details
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedBooking.id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Close booking details"
                  >
                    <XCircleIcon className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-5 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">
                      {getInitials(selectedBooking.customer)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">
                        {selectedBooking.customer}
                      </p>
                      <p className="text-sm text-slate-500">
                        {selectedBooking.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Salon</p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {selectedBooking.salon}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Service</p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {selectedBooking.service}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Date</p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {formatDate(selectedBooking.date)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Time</p>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {selectedBooking.time}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Amount</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatCurrency(selectedBooking.amount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Status</p>
                      <span
                        className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                          statusStyles[selectedBooking.status]
                        }`}
                      >
                        {selectedBooking.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end border-t border-slate-200 bg-slate-50 p-4">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Demo data notice */}
          <div className="flex items-start gap-3 rounded-lg border border-indigo-100 bg-indigo-50/70 p-4">
            <UserIcon className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <p className="text-sm font-medium text-indigo-900">
                Development preview
              </p>
              <p className="mt-1 text-xs leading-5 text-indigo-700">
                This page currently displays sample booking records.
                Connect it to the Booking microservice to load live
                appointments and enable booking management actions.
              </p>
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
