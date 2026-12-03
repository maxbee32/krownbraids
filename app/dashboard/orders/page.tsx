
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import DashboardLayout from "../../components/DashboardLayout";

import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  ShoppingBagIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  CurrencyPoundIcon,
  EyeIcon,
  XMarkIcon,
  FunnelIcon,
  ChevronDownIcon,
  CalendarDaysIcon,
  UserIcon,
  BuildingStorefrontIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ClipboardDocumentListIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

type PaymentStatus =
  | "PAID"
  | "PENDING"
  | "FAILED"
  | "REFUNDED";

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: number;
  orderNumber: string;
  supplierName: string;
  supplierEmail: string;
  supplierPhone: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
  notes?: string;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: 1,
    orderNumber: "KB-ORD-2026-001",
    supplierName: "Beauty Essentials Ghana",
    supplierEmail: "orders@beautyessentials.com",
    supplierPhone: "+233 24 000 1122",
    customerName: "Ama Mensah",
    customerEmail: "ama@example.com",
    customerPhone: "+233 24 111 2233",
    deliveryAddress: "East Legon, Accra, Ghana",
    items: [
      { id: 1, name: "Professional Hair Shampoo", quantity: 3, unitPrice: 85 },
      { id: 2, name: "Conditioning Treatment", quantity: 2, unitPrice: 120 },
    ],
    subtotal: 495,
    deliveryFee: 25,
    total: 520,
    status: "PENDING",
    paymentStatus: "PENDING",
    paymentMethod: "Mobile Money",
    createdAt: "2026-11-21T10:30:00",
    notes: "Please deliver during business hours.",
  },
  {
    id: 2,
    orderNumber: "KB-ORD-2026-002",
    supplierName: "Glamour Hair Supplies",
    supplierEmail: "sales@glamourhair.com",
    supplierPhone: "+233 20 222 3344",
    customerName: "Akosua Boateng",
    customerEmail: "akosua@example.com",
    customerPhone: "+233 20 333 4455",
    deliveryAddress: "Kumasi, Ashanti Region, Ghana",
    items: [
      { id: 3, name: "Premium Hair Extensions", quantity: 2, unitPrice: 350 },
      { id: 4, name: "Hair Styling Gel", quantity: 4, unitPrice: 45 },
    ],
    subtotal: 880,
    deliveryFee: 40,
    total: 920,
    status: "PROCESSING",
    paymentStatus: "PAID",
    paymentMethod: "Card",
    createdAt: "2026-11-20T14:15:00",
  },
  {
    id: 3,
    orderNumber: "KB-ORD-2026-003",
    supplierName: "Salon Pro Distributors",
    supplierEmail: "hello@salonpro.com",
    supplierPhone: "+233 50 444 5566",
    customerName: "Efua Owusu",
    customerEmail: "efua@example.com",
    customerPhone: "+233 50 555 6677",
    deliveryAddress: "Airport Residential, Accra, Ghana",
    items: [
      { id: 5, name: "Salon Hair Dryer", quantity: 1, unitPrice: 650 },
    ],
    subtotal: 650,
    deliveryFee: 30,
    total: 680,
    status: "DELIVERED",
    paymentStatus: "PAID",
    paymentMethod: "Mobile Money",
    createdAt: "2026-11-18T09:00:00",
  },
  {
    id: 4,
    orderNumber: "KB-ORD-2026-004",
    supplierName: "Beauty Essentials Ghana",
    supplierEmail: "orders@beautyessentials.com",
    supplierPhone: "+233 24 000 1122",
    customerName: "Abena Asare",
    customerEmail: "abena@example.com",
    customerPhone: "+233 24 777 8899",
    deliveryAddress: "Adum, Kumasi, Ghana",
    items: [
      { id: 6, name: "Hair Care Starter Kit", quantity: 2, unitPrice: 180 },
    ],
    subtotal: 360,
    deliveryFee: 20,
    total: 380,
    status: "CONFIRMED",
    paymentStatus: "PAID",
    paymentMethod: "Card",
    createdAt: "2026-11-17T11:45:00",
  },
  {
    id: 5,
    orderNumber: "KB-ORD-2026-005",
    supplierName: "Glamour Hair Supplies",
    supplierEmail: "sales@glamourhair.com",
    supplierPhone: "+233 20 222 3344",
    customerName: "Nana Yaa",
    customerEmail: "nanayaa@example.com",
    customerPhone: "+233 20 888 9900",
    deliveryAddress: "Tema Community 25, Ghana",
    items: [
      { id: 7, name: "Braiding Hair Extensions", quantity: 5, unitPrice: 75 },
    ],
    subtotal: 375,
    deliveryFee: 25,
    total: 400,
    status: "CANCELLED",
    paymentStatus: "REFUNDED",
    paymentMethod: "Mobile Money",
    createdAt: "2026-11-16T16:20:00",
  },
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  CONFIRMED: "bg-blue-50 text-blue-700 ring-blue-200",
  PROCESSING: "bg-violet-50 text-violet-700 ring-violet-200",
  SHIPPED: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-700 ring-rose-200",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-rose-50 text-rose-700",
  REFUNDED: "bg-slate-100 text-slate-600",
};

const STATUS_OPTIONS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${PAYMENT_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-lg p-3 ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.supplierName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "ALL" ||
        order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter((order) => order.paymentStatus === "PAID")
      .reduce((sum, order) => sum + order.total, 0);

    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "PENDING").length,
      processing: orders.filter(
        (order) =>
          order.status === "PROCESSING" ||
          order.status === "CONFIRMED" ||
          order.status === "SHIPPED"
      ).length,
      delivered: orders.filter((order) => order.status === "DELIVERED").length,
      revenue: totalRevenue,
    };
  }, [orders]);

  const updateOrderStatus = (orderId: number, status: OrderStatus) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );

    setSelectedOrder((previous) =>
      previous?.id === orderId
        ? { ...previous, status }
        : previous
    );
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPaymentFilter("ALL");
    setCurrentPage(1);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-600">
                <Link href="/dashboard" className="hover:text-indigo-800">
                  Administration
                </Link>
                <span className="text-slate-300">/</span>
                <span>Orders</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Supplier Orders
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Monitor orders, track fulfilment and manage supplier transactions.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setOrders(INITIAL_ORDERS);
                  resetFilters();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <ArrowPathIcon className="h-4 w-4" />
                Reset demo data
              </button>
            </div>
          </div>

          {/* Demo notice */}
          <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-blue-900">
                Frontend preview
              </p>
              <p className="mt-1 text-sm text-blue-800">
                This page currently uses sample orders. Status changes are local
                and will reset when the page is refreshed. Backend integration
                will replace this data.
              </p>
            </div>
          </div>

          {/* Statistics */}
          <section>
            <div className="mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Order statistics
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Overview of supplier order activity
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Orders"
                value={String(stats.total)}
                description="All recorded orders"
                icon={ShoppingBagIcon}
                color="bg-indigo-50 text-indigo-600"
              />

              <StatCard
                title="Pending Orders"
                value={String(stats.pending)}
                description="Awaiting supplier confirmation"
                icon={ClockIcon}
                color="bg-amber-50 text-amber-600"
              />

              <StatCard
                title="In Progress"
                value={String(stats.processing)}
                description="Confirmed, processing or shipped"
                icon={ArrowPathIcon}
                color="bg-violet-50 text-violet-600"
              />

              <StatCard
                title="Paid Order Value"
                value={formatCurrency(stats.revenue)}
                description="Total value of paid sample orders"
                icon={CurrencyPoundIcon}
                color="bg-emerald-50 text-emerald-600"
              />
            </div>
          </section>

          {/* Secondary metrics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-50 p-2.5">
                  <CheckCircleIcon className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Delivered orders</p>
                  <p className="text-xl font-semibold text-slate-900">
                    {stats.delivered}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5">
                  <ClipboardDocumentListIcon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Filtered results</p>
                  <p className="text-xl font-semibold text-slate-900">
                    {filteredOrders.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-rose-50 p-2.5">
                  <XCircleIcon className="h-5 w-5 text-rose-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Cancelled orders</p>
                  <p className="text-xl font-semibold text-slate-900">
                    {orders.filter((order) => order.status === "CANCELLED").length}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Orders table */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Order directory
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Search and manage supplier orders
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search orders, customers..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-72"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters((value) => !value)}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                    showFilters
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <FunnelIcon className="h-4 w-4" />
                  Filters
                  <ChevronDownIcon
                    className={`h-4 w-4 transition ${showFilters ? "rotate-180" : ""}`}
                  />
                </button>
              </div>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50 p-5 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Order status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                  >
                    <option value="ALL">All statuses</option>
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Payment status
                  </label>
                  <select
                    value={paymentFilter}
                    onChange={(event) => {
                      setPaymentFilter(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                  >
                    <option value="ALL">All payments</option>
                    <option value="PAID">Paid</option>
                    <option value="PENDING">Pending</option>
                    <option value="FAILED">Failed</option>
                    <option value="REFUNDED">Refunded</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Supplier</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 font-medium">Payment</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.items.length} item(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {order.customerName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.customerEmail}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {order.supplierName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.supplierPhone}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-900">
                        {formatCurrency(order.total)}
                      </td>

                      <td className="px-5 py-4">
                        <PaymentBadge status={order.paymentStatus} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <EyeIcon className="h-4 w-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {paginatedOrders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-5 py-16 text-center">
                        <div className="mx-auto flex max-w-sm flex-col items-center">
                          <div className="rounded-full bg-slate-100 p-4">
                            <ShoppingBagIcon className="h-7 w-7 text-slate-400" />
                          </div>
                          <p className="mt-4 font-semibold text-slate-800">
                            No orders found
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Try adjusting your search or filters.
                          </p>
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Clear all filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredOrders.length === 0
                    ? 0
                    : (currentPage - 1) * pageSize + 1}
                </span>
                {" "}to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(currentPage * pageSize, filteredOrders.length)}
                </span>
                {" "}of{" "}
                <span className="font-semibold text-slate-700">
                  {filteredOrders.length}
                </span>
                {" "}orders
              </p>

              <div className="flex items-center gap-3">
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600 outline-none"
                  aria-label="Rows per page"
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={20}>20 per page</option>
                </select>

                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                </button>

                <span className="text-xs font-medium text-slate-600">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Footer */}
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row">
            <p>Krownbraids Platform Administration</p>
            <p>Supplier order management</p>
          </div>
        </div>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Order details
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Placed {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close order details"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Modal content */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Customer information
                    </h3>
                  </div>

                  <p className="font-semibold text-slate-800">
                    {selectedOrder.customerName}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <EnvelopeIcon className="h-3.5 w-3.5" />
                    {selectedOrder.customerEmail}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <PhoneIcon className="h-3.5 w-3.5" />
                    {selectedOrder.customerPhone}
                  </p>

                  <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
                    <MapPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {selectedOrder.deliveryAddress}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <BuildingStorefrontIcon className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Supplier information
                    </h3>
                  </div>

                  <p className="font-semibold text-slate-800">
                    {selectedOrder.supplierName}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <EnvelopeIcon className="h-3.5 w-3.5" />
                    {selectedOrder.supplierEmail}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <PhoneIcon className="h-3.5 w-3.5" />
                    {selectedOrder.supplierPhone}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Ordered items
                </h3>

                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs text-slate-500">
                        <th className="px-4 py-3 font-medium">Product</th>
                        <th className="px-4 py-3 text-center font-medium">Qty</th>
                        <th className="px-4 py-3 text-right font-medium">Unit price</th>
                        <th className="px-4 py-3 text-right font-medium">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 text-sm font-medium text-slate-800">
                            {item.name}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-slate-600">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-slate-600">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-semibold text-slate-800">
                            {formatCurrency(item.quantity * item.unitPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment and totals */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="mb-3 text-sm font-semibold text-slate-900">
                    Payment information
                  </h3>

                  <div className="flex justify-between py-2 text-sm">
                    <span className="text-slate-500">Payment method</span>
                    <span className="font-medium text-slate-800">
                      {selectedOrder.paymentMethod}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 text-sm">
                    <span className="text-slate-500">Payment status</span>
                    <PaymentBadge status={selectedOrder.paymentStatus} />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex justify-between py-1.5 text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-medium text-slate-800">
                      {formatCurrency(selectedOrder.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between py-1.5 text-sm">
                    <span className="text-slate-500">Delivery fee</span>
                    <span className="font-medium text-slate-800">
                      {formatCurrency(selectedOrder.deliveryFee)}
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between border-t border-slate-200 pt-3">
                    <span className="font-semibold text-slate-900">
                      Total
                    </span>
                    <span className="text-lg font-bold text-indigo-700">
                      {formatCurrency(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-900">
                    Customer notes
                  </p>
                  <p className="mt-1 text-sm text-amber-800">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              {/* Status management */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Order status
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Demo only — status changes are not saved to the backend.
                    </p>
                  </div>

                  <StatusBadge status={selectedOrder.status} />
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Update status
                  </label>

                  <select
                    value={selectedOrder.status}
                    onChange={(event) =>
                      updateOrderStatus(
                        selectedOrder.id,
                        event.target.value as OrderStatus
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
