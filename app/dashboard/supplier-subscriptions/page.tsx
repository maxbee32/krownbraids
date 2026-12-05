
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
  CubeIcon,
} from "@heroicons/react/24/outline";
import DashboardLayout from "../../components/DashboardLayout";

// ─── Types ───
interface SupplierPlan {
  id: number;
  name: string;
  code: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxProducts: number | null;
  maxOrdersPerMonth: number | null;
  maxTeamMembers: number | null;
  maxWarehouses: number | null;
  bulkPricing: boolean;
  apiAccess: boolean;
  featuredListings: boolean;
  customBranding: boolean;
  whiteLabel: boolean;
  analytics: boolean;
  prioritySupport: boolean;
  advancedReporting: boolean;
  multiCurrency: boolean;
  popular: boolean;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

type FeatureKey =
  | "bulkPricing"
  | "apiAccess"
  | "featuredListings"
  | "customBranding"
  | "whiteLabel"
  | "analytics"
  | "prioritySupport"
  | "advancedReporting"
  | "multiCurrency"
  | "popular";

const FEATURES: { key: FeatureKey; label: string }[] = [
  { key: "bulkPricing", label: "Bulk pricing" },
  { key: "apiAccess", label: "API access" },
  { key: "featuredListings", label: "Featured listings" },
  { key: "customBranding", label: "Custom branding" },
  { key: "whiteLabel", label: "White label" },
  { key: "analytics", label: "Analytics" },
  { key: "prioritySupport", label: "Priority support" },
  { key: "advancedReporting", label: "Advanced reporting" },
  { key: "multiCurrency", label: "Multi-currency" },
  { key: "popular", label: "Popular (featured)" },
];

const emptyForm = {
  name: "",
  code: "",
  description: "",
  monthlyPrice: "",
  yearlyPrice: "",
  maxProducts: "",
  maxOrdersPerMonth: "",
  maxTeamMembers: "",
  maxWarehouses: "",
  bulkPricing: false,
  apiAccess: false,
  featuredListings: false,
  customBranding: false,
  whiteLabel: false,
  analytics: false,
  prioritySupport: false,
  advancedReporting: false,
  multiCurrency: false,
  popular: false,
};

const emptyDeleteModal = {
  isOpen: false,
  planId: null as number | null,
  planName: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

const labelClass =
  "mb-1.5 block text-[12px] font-semibold text-slate-600";

const limitText = (
  value: number | null | undefined,
  singular: string,
  plural: string
) =>
  value === null || value === undefined
    ? `Unlimited ${plural}`
    : `Up to ${value} ${value === 1 ? singular : plural}`;

export default function SupplierPlansPage() {
  const router = useRouter();

  // ─── State ───
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [plans, setPlans] = useState<SupplierPlan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SupplierPlan | null>(null);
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
  const toIntOrNull = (value: string) =>
    value ? parseInt(value) : null;

  const buildPayload = () => ({
    name: formData.name,
    description: formData.description,
    monthlyPrice: parseFloat(formData.monthlyPrice),
    yearlyPrice:
      parseFloat(formData.yearlyPrice) ||
      parseFloat(formData.monthlyPrice) * 10,
    maxProducts: toIntOrNull(formData.maxProducts),
    maxOrdersPerMonth: toIntOrNull(formData.maxOrdersPerMonth),
    maxTeamMembers: toIntOrNull(formData.maxTeamMembers),
    maxWarehouses: toIntOrNull(formData.maxWarehouses),
    bulkPricing: formData.bulkPricing,
    apiAccess: formData.apiAccess,
    featuredListings: formData.featuredListings,
    customBranding: formData.customBranding,
    whiteLabel: formData.whiteLabel,
    analytics: formData.analytics,
    prioritySupport: formData.prioritySupport,
    advancedReporting: formData.advancedReporting,
    multiCurrency: formData.multiCurrency,
    popular: formData.popular,
  });

  // Returns parsed JSON, or null after alerting when the server didn't send JSON.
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

      const response = await fetch(
        "/api/auth/supplier-subscription-plans",
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        setFetchError("The server returned an unexpected response.");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setFetchError(data?.message || "Failed to load supplier plans.");
        return;
      }

      const plansData = Array.isArray(data) ? data : data.data || [];

      setPlans(
        plansData.map((p: Omit<SupplierPlan, "active"> & { active?: boolean | string; isActive?: boolean }) => ({
          ...p,
          active:
            p.active === true ||
            p.active === "true" ||
            p.isActive === true,
        }))
      );
    } catch (error) {
      console.error("Error fetching supplier plans:", error);
      setFetchError("Unable to load supplier plans.");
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

  const openEditModal = (plan: SupplierPlan) => {
    setEditingPlan(plan);

    setFormData({
      name: plan.name,
      code: plan.code,
      description: plan.description || "",
      monthlyPrice: plan.monthlyPrice?.toString() || "",
      yearlyPrice: plan.yearlyPrice?.toString() || "",
      maxProducts: plan.maxProducts?.toString() || "",
      maxOrdersPerMonth: plan.maxOrdersPerMonth?.toString() || "",
      maxTeamMembers: plan.maxTeamMembers?.toString() || "",
      maxWarehouses: plan.maxWarehouses?.toString() || "",
      bulkPricing: plan.bulkPricing || false,
      apiAccess: plan.apiAccess || false,
      featuredListings: plan.featuredListings || false,
      customBranding: plan.customBranding || false,
      whiteLabel: plan.whiteLabel || false,
      analytics: plan.analytics || false,
      prioritySupport: plan.prioritySupport || false,
      advancedReporting: plan.advancedReporting || false,
      multiCurrency: plan.multiCurrency || false,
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

    if (!formData.name || !formData.code || !formData.monthlyPrice) {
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

      // The plan code is fixed once created, so it is only sent on add.
      const payload = isEdit
        ? buildPayload()
        : {
            ...buildPayload(),
            code: formData.code.toUpperCase(),
            active: true,
          };

      const response = await fetch(
        isEdit
          ? `/api/auth/supplier-subscription-plans/${editingPlan!.id}`
          : "/api/auth/supplier-subscription-plans",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await readJson(response);

      if (data === null) return;

      if (response.ok) {
        showAlert(
          "success",
          isEdit
            ? "Supplier plan updated successfully!"
            : "Supplier plan added successfully!"
        );

        closeFormModal();
        fetchPlans();
      } else {
        showAlert(
          "error",
          data?.message ||
            `Failed to ${isEdit ? "update" : "add"} supplier plan`
        );
      }
    } catch (error) {
      console.error("Save supplier plan error:", error);

      showAlert(
        "error",
        `Failed to ${isEdit ? "update" : "add"} supplier plan`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Activate / deactivate ───
  const handleToggleStatus = async (plan: SupplierPlan) => {
    const newStatus = !plan.active;

    try {
      setTogglingId(plan.id);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        `/api/auth/supplier-subscription-plans/${plan.id}/toggle-active`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        setPlans((prev) =>
          prev.map((p) =>
            p.id === plan.id ? { ...p, active: newStatus } : p
          )
        );

        showAlert(
          "success",
          `Supplier plan ${newStatus ? "activated" : "deactivated"} successfully!`
        );

        return;
      }

      const data = await readJson(response);

      if (data === null) return;

      showAlert(
        "error",
        data?.message || "Failed to update supplier plan status"
      );
    } catch (error) {
      console.error("Toggle supplier plan error:", error);
      showAlert("error", "Failed to update supplier plan status");
    } finally {
      setTogglingId(null);
    }
  };

  // ─── Delete ───
  const openDeleteModal = (plan: SupplierPlan) => {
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
        `/api/auth/supplier-subscription-plans/${planId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok || response.status === 204) {
        setPlans((prev) => prev.filter((p) => p.id !== planId));
        setDeleteModal(emptyDeleteModal);
        showAlert("success", "Supplier plan deleted successfully!");
        return;
      }

      const data = await readJson(response);

      if (data !== null) {
        showAlert(
          "error",
          data?.message || "Failed to delete supplier plan"
        );
      }

      setDeleteModal(emptyDeleteModal);
    } catch (error) {
      console.error("Delete supplier plan error:", error);
      showAlert("error", "Failed to delete supplier plan");
      setDeleteModal(emptyDeleteModal);
    } finally {
      setIsDeleting(false);
    }
  };

  // ─── Stats & filtering ───
  const stats = {
    total: plans.length,
    active: plans.filter((p) => p.active).length,
    popular: plans.filter((p) => p.popular).length,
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
      <DashboardLayout title="Supplier Plans">
        <div className="min-h-[50vh] bg-slate-50">
          <div className="flex h-[50vh] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
              <p className="text-[13px] font-medium text-slate-500">
                Loading supplier plans…
              </p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Supplier Plans"
      description="Subscription tiers suppliers pay for, with limits on products, orders and team."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchPlans}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-600 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add Supplier Plan
          </button>
        </div>
      }
    >
      <div className="min-h-screen bg-slate-50">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Alert Notifications */}
          {alert && (
            <div
              className={`flex items-center gap-3 rounded-xl border p-4 shadow-sm ${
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
              >
                <XCircleIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Fetch Error */}
          {fetchError && (
            <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm">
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
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Supplier Plans
                </p>
                <div className="rounded-lg bg-blue-50 p-2">
                  <CubeIcon className="h-5 w-5 text-blue-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                {stats.total}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Total subscription tiers
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Active Plans
                </p>
                <div className="rounded-lg bg-emerald-50 p-2">
                  <CheckCircleIcon className="h-5 w-5 text-emerald-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-emerald-700">
                {stats.active}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Currently available
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Popular Plans
                </p>
                <div className="rounded-lg bg-indigo-50 p-2">
                  <CheckCircleIcon className="h-5 w-5 text-indigo-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-indigo-700">
                {stats.popular}
              </p>

              <p className="mt-1 text-[12px] text-slate-500">
                Featured subscription tiers
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Average Monthly Price
                </p>
                <div className="rounded-lg bg-sky-50 p-2">
                  <CubeIcon className="h-5 w-5 text-sky-600" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold tracking-tight text-sky-700">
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
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/10"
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

              const enabledFeatures = FEATURES.filter(
                (f) => f.key !== "popular" && plan[f.key]
              );

              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    !plan.active ? "opacity-70" : ""
                  }`}
                >
                  <div className="h-1 w-full bg-blue-600" />

                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-[15px] font-bold text-slate-900">
                            {plan.name}
                          </h3>

                          {plan.popular && (
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                              Popular
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-[12px] font-medium text-slate-400">
                          {plan.code}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          plan.active
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            plan.active ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        />
                        {plan.active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                      <p className="text-3xl font-bold tracking-tight text-slate-900">
                        £{plan.monthlyPrice}
                        <span className="ml-1 text-[13px] font-medium text-slate-500">
                          /month
                        </span>
                      </p>

                      {plan.yearlyPrice ? (
                        <p className="mt-1.5 text-[12px] font-medium text-emerald-700">
                          or £{plan.yearlyPrice}/year
                        </p>
                      ) : null}
                    </div>

                    {plan.description && (
                      <p className="mt-4 text-[13px] leading-relaxed text-slate-600">
                        {plan.description}
                      </p>
                    )}

                    {/* Limits */}
                    <div className="mt-5">
                      <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Plan Limits
                      </h4>

                      <ul className="space-y-2.5 text-[13px] text-slate-600">
                        <li className="flex items-center gap-2.5">
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                          {limitText(
                            plan.maxProducts,
                            "product",
                            "products"
                          )}
                        </li>

                        <li className="flex items-center gap-2.5">
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                          {plan.maxOrdersPerMonth === null ||
                          plan.maxOrdersPerMonth === undefined
                            ? "Unlimited orders/month"
                            : `Up to ${plan.maxOrdersPerMonth} orders/month`}
                        </li>

                        <li className="flex items-center gap-2.5">
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                          {limitText(
                            plan.maxTeamMembers,
                            "team member",
                            "team members"
                          )}
                        </li>

                        <li className="flex items-center gap-2.5">
                          <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                          {limitText(
                            plan.maxWarehouses,
                            "warehouse",
                            "warehouses"
                          )}
                        </li>
                      </ul>
                    </div>

                    {/* Features */}
                    {enabledFeatures.length > 0 && (
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Included Features
                        </h4>

                        <div className="flex flex-wrap gap-1.5">
                          {enabledFeatures.map((f) => (
                            <span
                              key={f.key}
                              className="rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700"
                            >
                              {f.label}
                            </span>
                          ))}
                        </div>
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
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[12px] font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <XCircleIcon className="h-4 w-4" />
                          {isToggling ? "Updating..." : "Deactivate"}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(plan)}
                          disabled={isToggling}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircleIcon className="h-4 w-4" />
                          {isToggling ? "Updating..." : "Activate"}
                        </button>
                      )}

                      <button
                        onClick={() => openEditModal(plan)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[12px] font-semibold text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                        Edit
                      </button>

                      <button
                        onClick={() => openDeleteModal(plan)}
                        className="flex items-center justify-center rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-red-600 transition-colors hover:border-red-200 hover:bg-red-100 hover:text-red-700"
                        title="Delete supplier plan"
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
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mb-4 rounded-2xl bg-blue-50 p-4">
                <CubeIcon className="h-9 w-9 text-blue-600" />
              </div>

              <p className="text-[15px] font-bold text-slate-900">
                {searchTerm || filterStatus !== "All"
                  ? "No supplier plans found"
                  : "No supplier plans yet"}
              </p>

              <p className="mt-1 max-w-sm text-[13px] text-slate-500">
                {searchTerm || filterStatus !== "All"
                  ? "Try adjusting your search or status filters."
                  : "Add your first supplier plan to get started."}
              </p>

              {!searchTerm && filterStatus === "All" && (
                <button
                  onClick={openAddModal}
                  className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add Supplier Plan
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Supplier Plan Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h3 className="text-[18px] font-bold text-slate-900">
                  {editingPlan
                    ? "Edit Supplier Plan"
                    : "Add Supplier Plan"}
                </h3>

                <p className="mt-1 text-[12px] text-slate-500">
                  Configure pricing, limits and available features.
                </p>
              </div>

              <button
                onClick={closeFormModal}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {/* Basic Information */}
              <div>
                <h4 className="mb-3 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                  Basic Information
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Plan name *
                    </label>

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
                      placeholder="e.g. Wholesale"
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Plan code *
                    </label>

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
                      placeholder="e.g. WHOLESALE"
                      required
                      disabled={!!editingPlan}
                    />

                    {editingPlan && (
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        The code can’t be changed after creation.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className={labelClass}>
                  Description
                </label>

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
                  rows={3}
                />
              </div>

              {/* Pricing */}
              <div className="border-t border-slate-100 pt-5">
                <h4 className="mb-3 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                  Pricing
                </h4>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Monthly price (£) *
                    </label>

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
                      placeholder="49.99"
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Yearly price (£)
                    </label>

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
              </div>

              {/* Limits */}
              <div className="border-t border-slate-100 pt-5">
                <h4 className="mb-1 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                  Plan Limits
                </h4>

                <p className="mb-3 text-[12px] text-slate-400">
                  Leave blank for unlimited access.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    min="0"
                    value={formData.maxProducts}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxProducts: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Max products"
                  />

                  <input
                    type="number"
                    min="0"
                    value={formData.maxOrdersPerMonth}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxOrdersPerMonth: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Max orders per month"
                  />

                  <input
                    type="number"
                    min="0"
                    value={formData.maxTeamMembers}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxTeamMembers: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Max team members"
                  />

                  <input
                    type="number"
                    min="0"
                    value={formData.maxWarehouses}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxWarehouses: e.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Max warehouses"
                  />
                </div>
              </div>

              {/* Features */}
              <div className="border-t border-slate-100 pt-5">
                <h4 className="mb-3 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                  Features
                </h4>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {FEATURES.map(({ key, label }) => (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-3 text-[12px] font-medium transition-colors ${
                        formData[key]
                          ? "border-blue-200 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-slate-50"
                      }`}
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

              {/* Form Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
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
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Saving...
                    </>
                  ) : editingPlan ? (
                    "Save changes"
                  ) : (
                    "Add Supplier Plan"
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
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <TrashIcon className="h-5 w-5 text-red-600" />
              </div>

              <h3 className="text-[18px] font-bold text-slate-900">
                Delete Supplier Plan
              </h3>

              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-900">
                  “{deleteModal.planName}”
                </span>
                ? This will permanently delete the plan and cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 border-t border-slate-100 bg-slate-50 p-5">
              <button
                onClick={() => setDeleteModal(emptyDeleteModal)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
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
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
