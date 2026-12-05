// app/dashboard/subscriptions/page.tsx
"use client";

import { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CreditCardIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import DashboardLayout from "../../components/DashboardLayout";

// ─── Types ───
interface SalonPlan {
  id: number;
  name: string;
  code: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxServices: number;
  maxBookingsPerMonth: number;
  onlineBooking: boolean;
  analytics: boolean;
  prioritySupport: boolean;
  customBranding: boolean;
  popular: boolean;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
  subscriberCount?: number;
}

type FeatureKey =
  | "onlineBooking"
  | "analytics"
  | "prioritySupport"
  | "customBranding"
  | "popular";

const FEATURES: { key: FeatureKey; label: string }[] = [
  { key: "onlineBooking", label: "Online booking" },
  { key: "analytics", label: "Analytics" },
  { key: "prioritySupport", label: "Priority support" },
  { key: "customBranding", label: "Custom branding" },
  { key: "popular", label: "Popular (featured)" },
];

const emptyForm = {
  name: "",
  code: "",
  description: "",
  monthlyPrice: "",
  yearlyPrice: "",
  maxServices: "",
  maxBookingsPerMonth: "",
  onlineBooking: false,
  analytics: false,
  prioritySupport: false,
  customBranding: false,
  popular: false,
};

const emptyDeleteModal = {
  isOpen: false,
  planId: null as number | null,
  planName: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

const labelClass =
  "mb-1.5 block text-[12px] font-semibold text-slate-600";

// Accent bar colour per well-known plan name
const getPlanAccent = (name: string): string => {
  const accents: Record<string, string> = {
    starter: "bg-sky-500",
    professional: "bg-blue-600",
    enterprise: "bg-indigo-600",
    premium: "bg-violet-600",
  };

  return accents[name.toLowerCase()] || "bg-slate-400";
};

const normalizePlan = (p: Omit<SalonPlan, "active"> & {
  active?: boolean | string;
  isActive?: boolean | string;
}): SalonPlan => ({
  ...p,
  active:
    p.isActive === true ||
    p.isActive === "true" ||
    p.active === true ||
    p.active === "true",
});

export default function SalonPlansPage() {
  const router = useRouter();

  // ─── State ───
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [plans, setPlans] = useState<SalonPlan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SalonPlan | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deleteModal, setDeleteModal] = useState(emptyDeleteModal);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const statusFilters = ["All", "Active", "Inactive"];

  // ─── Alert ───
  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  // ─── Helpers ───


  const buildPayload = () => ({
    name: formData.name,
    code: formData.code.toUpperCase(),
    description: formData.description,
    monthlyPrice: parseFloat(formData.monthlyPrice),
    yearlyPrice:
      parseFloat(formData.yearlyPrice) ||
      parseFloat(formData.monthlyPrice) * 10,
    maxServices: parseInt(formData.maxServices),
    maxBookingsPerMonth: parseInt(formData.maxBookingsPerMonth),
    onlineBooking: formData.onlineBooking,
    analytics: formData.analytics,
    prioritySupport: formData.prioritySupport,
    customBranding: formData.customBranding,
    popular: formData.popular,
  });

  // Returns parsed JSON, or null when the server didn't send JSON
  const readJson = async (response: Response) => {
    const contentType = response.headers.get("content-type");

    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();

      console.error("Non-JSON response:", text.substring(0, 200));

      if (text.includes("<!DOCTYPE") || text.includes("<html")) {
        showAlert(
          "error",
          "API endpoint not found. Please check that the server is running."
        );
      } else {
        showAlert("error", "Server error. Please try again.");
      }

      return null;
    }

    return response.json();
  };

  // ─── Fetch plans ───
  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError(null);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/auth/subscription-plans", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();

        console.error("Non-JSON response:", text.substring(0, 200));

        setFetchError("The server returned an unexpected response.");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setFetchError(data?.message || "Failed to load salon plans.");
        return;
      }

      let plansData = data.data || data || [];

      if (!Array.isArray(plansData)) {
        plansData = [];
      }

      setPlans(plansData.map(normalizePlan));
    } catch (error) {
      console.error("Error fetching salon plans:", error);
      setFetchError("Unable to load salon plans.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/");
      return;
    }

    const pending = window.setTimeout(fetchPlans, 0);
    return () => window.clearTimeout(pending);
  }, [router, fetchPlans]);

  // ─── Modal open / close ───
  const openAddModal = () => {
    setEditingPlan(null);
    setFormData(emptyForm);
    setShowFormModal(true);
  };

  const openEditModal = (plan: SalonPlan) => {
    setEditingPlan(plan);

    setFormData({
      name: plan.name,
      code: plan.code,
      description: plan.description || "",
      monthlyPrice: plan.monthlyPrice?.toString() || "",
      yearlyPrice: plan.yearlyPrice?.toString() || "",
      maxServices: plan.maxServices?.toString() || "",
      maxBookingsPerMonth: plan.maxBookingsPerMonth?.toString() || "",
      onlineBooking: plan.onlineBooking || false,
      analytics: plan.analytics || false,
      prioritySupport: plan.prioritySupport || false,
      customBranding: plan.customBranding || false,
      popular: plan.popular || false,
    });

    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingPlan(null);
    setFormData(emptyForm);
  };

  // ─── Create / update ───
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.code ||
      !formData.monthlyPrice ||
      !formData.maxServices ||
      !formData.maxBookingsPerMonth
    ) {
      showAlert("error", "Please fill in all required fields.");
      return;
    }

    const isEdit = !!editingPlan;

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        isEdit
          ? `/api/auth/subscription-plans/${editingPlan!.id}`
          : "/api/auth/subscription-plans",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(buildPayload()),
        }
      );

      const data = await readJson(response);

      if (data === null) return;

      if (response.ok) {
        showAlert(
          "success",
          isEdit
            ? "Salon plan updated successfully!"
            : "Salon plan added successfully!"
        );

        closeFormModal();
        fetchPlans();
      } else {
        showAlert(
          "error",
          data?.message || `Failed to ${isEdit ? "update" : "add"} salon plan`
        );
      }
    } catch (error) {
      console.error("Save salon plan error:", error);

      showAlert(
        "error",
        `Failed to ${isEdit ? "update" : "add"} salon plan`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Activate / deactivate ───
  const handleToggleStatus = async (plan: SalonPlan) => {
    const newStatus = !plan.active;

    try {
      setTogglingId(plan.id);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      // Try PATCH first
      let response = await fetch(
        `/api/auth/subscription-plans/${plan.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: newStatus }),
        }
      );

      // If PATCH isn't supported, fall back to PUT with the full plan
      if (
        response.status === 404 ||
        response.status === 405 ||
        response.status === 500
      ) {
        response = await fetch(
          `/api/auth/subscription-plans/${plan.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              name: plan.name,
              code: plan.code,
              description: plan.description,
              monthlyPrice: plan.monthlyPrice,
              yearlyPrice: plan.yearlyPrice,
              maxServices: plan.maxServices,
              maxBookingsPerMonth: plan.maxBookingsPerMonth,
              onlineBooking: plan.onlineBooking,
              analytics: plan.analytics,
              prioritySupport: plan.prioritySupport,
              customBranding: plan.customBranding,
              popular: plan.popular,
              isActive: newStatus,
            }),
          }
        );
      }

      const data = await readJson(response);

      if (data === null) return;

      if (response.ok) {
        setPlans((prev) =>
          prev.map((p) =>
            p.id === plan.id ? { ...p, active: newStatus } : p
          )
        );

        showAlert(
          "success",
          `Salon plan ${newStatus ? "activated" : "deactivated"} successfully!`
        );
      } else {
        showAlert(
          "error",
          data?.message || "Failed to update salon plan status"
        );
      }
    } catch (error) {
      console.error("Toggle salon plan status error:", error);
      showAlert("error", "Failed to update salon plan status");
    } finally {
      setTogglingId(null);
    }
  };

  // ─── Delete ───
  const openDeleteModal = (plan: SalonPlan) => {
    setDeleteModal({
      isOpen: true,
      planId: plan.id,
      planName: plan.name,
    });
  };

  const handleDeletePlan = async () => {
    const { planId } = deleteModal;

    if (!planId) return;

    try {
      setIsDeleting(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        `/api/auth/subscription-plans/${planId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 204) {
        setPlans((prev) => prev.filter((p) => p.id !== planId));
        setDeleteModal(emptyDeleteModal);
        showAlert("success", "Salon plan deleted successfully!");
        return;
      }

      const data = await readJson(response);

      if (data === null) {
        setDeleteModal(emptyDeleteModal);
        return;
      }

      if (response.ok) {
        setPlans((prev) => prev.filter((p) => p.id !== planId));
        showAlert("success", "Salon plan deleted successfully!");
      } else {
        showAlert(
          "error",
          data?.message || "Failed to delete salon plan"
        );
      }

      setDeleteModal(emptyDeleteModal);
    } catch (error) {
      console.error("Delete salon plan error:", error);
      showAlert("error", "Failed to delete salon plan");
      setDeleteModal(emptyDeleteModal);
    } finally {
      setIsDeleting(false);
    }
  };

  // ─── Stats & filtering ───
  const stats = {
    total: plans.length,
    active: plans.filter((p) => p.active).length,
    subscribers: plans.reduce(
      (acc, p) => acc + (p.subscriberCount || 0),
      0
    ),
    avgPrice:
      plans.length > 0
        ? (
            plans.reduce(
              (acc, p) => acc + (Number(p.monthlyPrice) || 0),
              0
            ) / plans.length
          ).toFixed(2)
        : "0.00",
  };

  const filteredPlans = plans.filter((plan) => {
    const q = searchTerm.toLowerCase();

    const matchesSearch =
      plan.name.toLowerCase().includes(q) ||
      plan.code.toLowerCase().includes(q);

    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Active" && plan.active) ||
      (filterStatus === "Inactive" && !plan.active);

    return matchesSearch && matchesStatus;
  });

  // ─── Loading ───
  if (loading) {
    return (
      <DashboardLayout title="Salon Plans">
        <div className="min-h-screen bg-slate-50">
          <div className="flex h-[50vh] items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col items-center gap-3">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
              <p className="text-[13px] font-medium text-slate-500">
                Loading salon plans...
              </p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Salon Plans"
      description="Subscription tiers salons pay for, with limits on services and bookings."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchPlans}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add Salon Plan
          </button>
        </div>
      }
    >
      <div className="min-h-screen bg-slate-50">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Alert Notifications */}
          {alert && (
            <div
              className={`flex items-center gap-3 rounded-xl border p-3 ${
                alert.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {alert.type === "success" ? (
                <CheckCircleIcon className="h-5 w-5 shrink-0" />
              ) : (
                <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
              )}

              <span className="text-[13px] font-medium">
                {alert.message}
              </span>

              <button
                onClick={() => setAlert(null)}
                className="ml-auto rounded-md p-1 opacity-60 transition-opacity hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Fetch Error */}
          {fetchError && (
            <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">
              <XCircleIcon className="h-5 w-5 shrink-0" />

              <span className="text-[13px] font-medium">
                {fetchError}
              </span>

              <button
                onClick={fetchPlans}
                className="ml-auto rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-red-700 transition-colors hover:bg-red-100"
              >
                Try again
              </button>
            </div>
          )}

          {/* Stats Row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                  Salon Plans
                </p>
                <div className="rounded-lg bg-blue-50 p-2">
                  <CreditCardIcon className="h-5 w-5 text-blue-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                {stats.total}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Total subscription plans
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                  Active Plans
                </p>
                <div className="rounded-lg bg-emerald-50 p-2">
                  <CheckCircleIcon className="h-5 w-5 text-emerald-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-600">
                {stats.active}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Currently available plans
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                  Salon Subscribers
                </p>
                <div className="rounded-lg bg-indigo-50 p-2">
                  <UserGroupIcon className="h-5 w-5 text-indigo-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-indigo-600">
                {stats.subscribers}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Across all subscription plans
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                  Avg. Monthly Price
                </p>
                <div className="rounded-lg bg-sky-50 p-2">
                  <CreditCardIcon className="h-5 w-5 text-sky-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-sky-600">
                £{stats.avgPrice}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Average across all plans
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search by plan name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-[13px] text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {statusFilters.map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`rounded-lg px-4 py-2 text-[12px] font-semibold transition-colors ${
                    filterStatus === status
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredPlans.map((plan) => {
              const isToggling = togglingId === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    !plan.active ? "opacity-70" : ""
                  }`}
                >
                  <div className={`h-1.5 w-full ${getPlanAccent(plan.name)}`} />

                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-[15px] font-bold text-slate-900">
                            {plan.name}
                          </h3>

                          {plan.popular && (
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              Popular
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-[12px] font-medium text-slate-400">
                          {plan.code}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          plan.active
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {plan.active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mt-5 rounded-lg bg-slate-50 p-4">
                      <p className="text-3xl font-bold leading-none tracking-tight text-slate-900">
                        £{plan.monthlyPrice}
                        <span className="ml-1 text-[13px] font-medium text-slate-500">
                          /month
                        </span>
                      </p>

                      {plan.yearlyPrice ? (
                        <p className="mt-2 text-[12px] font-medium text-blue-700">
                          Or £{plan.yearlyPrice}/year
                        </p>
                      ) : null}
                    </div>

                    {plan.description && (
                      <p className="mt-4 text-[13px] leading-relaxed text-slate-600">
                        {plan.description}
                      </p>
                    )}

                    {/* Limits & features */}
                    <div className="mt-5">
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Plan features
                      </p>

                      <ul className="space-y-2.5 text-[13px] text-slate-600">
                        <li className="flex items-center gap-2">
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                          Up to {plan.maxServices} services
                        </li>

                        <li className="flex items-center gap-2">
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                          Up to {plan.maxBookingsPerMonth} bookings/month
                        </li>

                        {FEATURES.filter(
                          (f) => f.key !== "popular" && plan[f.key]
                        ).map((f) => (
                          <li
                            key={f.key}
                            className="flex items-center gap-2"
                          >
                            <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                            {f.label}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {plan.subscriberCount !== undefined && (
                      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-[12px] font-medium text-slate-500">
                        <UserGroupIcon className="h-4 w-4 text-slate-400" />
                        {plan.subscriberCount} salon{" "}
                        {plan.subscriberCount === 1
                          ? "subscriber"
                          : "subscribers"}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="border-t border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex gap-2">
                      {plan.active ? (
                        <button
                          onClick={() => handleToggleStatus(plan)}
                          disabled={isToggling}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isToggling ? (
                            <ArrowPathIcon className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircleIcon className="h-4 w-4" />
                          )}
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(plan)}
                          disabled={isToggling}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isToggling ? (
                            <ArrowPathIcon className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircleIcon className="h-4 w-4" />
                          )}
                          Activate
                        </button>
                      )}

                      <button
                        onClick={() => openEditModal(plan)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                        Edit
                      </button>

                      <button
                        onClick={() => openDeleteModal(plan)}
                        className="flex items-center justify-center rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-red-600 transition-colors hover:border-red-200 hover:bg-red-100"
                        title="Delete salon plan"
                        aria-label={`Delete ${plan.name}`}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredPlans.length === 0 && !fetchError && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-16 text-center shadow-sm">
              <div className="mb-4 rounded-2xl bg-blue-50 p-4">
                <CreditCardIcon className="h-9 w-9 text-blue-600" />
              </div>

              <p className="text-[15px] font-bold text-slate-900">
                {searchTerm || filterStatus !== "All"
                  ? "No salon plans found"
                  : "No salon plans yet"}
              </p>

              <p className="mt-1 max-w-sm text-[13px] text-slate-500">
                {searchTerm || filterStatus !== "All"
                  ? "Try adjusting your search or status filters."
                  : "Add your first salon plan to get started."}
              </p>

              {!searchTerm && filterStatus === "All" && (
                <button
                  onClick={openAddModal}
                  className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add Salon Plan
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Salon Plan Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Subscription management
                </p>

                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {editingPlan ? "Edit Salon Plan" : "Add Salon Plan"}
                </h3>
              </div>

              <button
                onClick={closeFormModal}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Plan name *</label>

                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="e.g. Professional"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Plan code *</label>

                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    className={inputClass}
                    placeholder="e.g. PROFESSIONAL"
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>

                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  className={`${inputClass} resize-none`}
                  placeholder="Who is this plan for?"
                  rows={2}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Monthly price (£) *</label>

                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.monthlyPrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        monthlyPrice: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="29.99"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Yearly price (£)</label>

                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.yearlyPrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        yearlyPrice: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Defaults to 10× monthly"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Max services *</label>

                  <input
                    type="number"
                    min="0"
                    value={formData.maxServices}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxServices: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="10"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Max bookings per month *
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={formData.maxBookingsPerMonth}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxBookingsPerMonth: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Features</label>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {FEATURES.map(({ key, label }) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50"
                    >
                      <input
                        type="checkbox"
                        checked={formData[key]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [key]: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                      />

                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <ArrowPathIcon className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : editingPlan ? (
                    "Save changes"
                  ) : (
                    "Add Salon Plan"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              <TrashIcon className="h-5 w-5 text-red-600" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Delete Salon Plan
            </h3>

            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                “{deleteModal.planName}”
              </span>
              ? This will permanently delete the plan and any salon
              subscriptions linked to it. This cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteModal(emptyDeleteModal)}
                disabled={isDeleting}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDeletePlan}
                disabled={isDeleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <ArrowPathIcon className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Plan"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
