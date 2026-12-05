
// app/dashboard/categories/page.tsx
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
  TagIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import DashboardLayout from "../../components/DashboardLayout";

// ─── Types ───
interface Category {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

const inputClass =
  "w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

const labelClass = "mb-1.5 block text-[12px] font-medium text-slate-600";

const emptyDeleteModal = {
  isOpen: false,
  categoryId: null as number | null,
  categoryName: "",
};

export default function CategoriesPage() {
  const router = useRouter();

  // ─── State ───
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [deleteModal, setDeleteModal] = useState(emptyDeleteModal);

  const statusFilters = ["All", "Active", "Inactive"];

  // ─── Alert ───
  const showAlert = useCallback((type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  }, []);

  // ─── Get all categories ───
  const fetchCategories = useCallback(async () => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      setLoading(true);

      const response = await fetch("/api/auth/categories", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        showAlert("error", "Server error. Please try again.");
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        showAlert("error", data?.message || "Failed to load categories");
        setLoading(false);
        return;
      }

      const categoriesData = Array.isArray(data) ? data : data?.data || [];

      const mappedCategories = categoriesData.map((cat: Omit<Category, "active"> & { active?: boolean | string | number }) => ({
        ...cat,
        active:
          cat.active === true ||
          cat.active === "true" ||
          cat.active === 1,
      }));

      setCategories(mappedCategories);
    } catch (error) {
      console.error("Fetch categories error:", error);
      showAlert("error", "Unable to load categories");
    } finally {
      setLoading(false);
    }
  }, [router, showAlert]);

  // ─── Initial load ───
  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/");
      return;
    }

    const pending = window.setTimeout(fetchCategories, 0);
    return () => window.clearTimeout(pending);
  }, [router, fetchCategories]);

  // ─── Stats ───
  const stats = {
    total: categories.length,
    active: categories.filter((c) => c.active === true).length,
    inactive: categories.filter((c) => c.active === false).length,
  };

  // ─── Search & filter ───
  const filteredCategories = categories.filter((category) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      category.name?.toLowerCase().includes(search) ||
      category.description?.toLowerCase().includes(search);

    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Active" && category.active) ||
      (filterStatus === "Inactive" && !category.active);

    return matchesSearch && matchesStatus;
  });

  // ─── Add modal ───
  const openAddModal = () => {
    setFormData({ name: "", description: "" });
    setShowAddModal(true);
  };

  // ─── Create category ───
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/auth/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
        }),
      });

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        showAlert("error", "Server error. Please try again.");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        showAlert("error", data?.message || "Failed to create category");
        return;
      }

      const newCategory = {
        ...data,
        active:
          data.active === true ||
          data.active === "true" ||
          data.active === 1,
      };

      setCategories((previous) => [...previous, newCategory]);

      showAlert("success", "Category added successfully!");
      setShowAddModal(false);
      setFormData({ name: "", description: "" });
    } catch (error) {
      console.error("Create category error:", error);
      showAlert("error", "Unable to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Edit modal ───
  const openEditModal = (category: Category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      description: category.description || "",
    });

    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingCategory(null);
  };

  // ─── Update category ───
  const handleEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingCategory) return;

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        `/api/auth/categories/${editingCategory.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name,
            description: formData.description,
          }),
        }
      );

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        showAlert("error", "Server error. Please try again.");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        showAlert("error", data?.message || "Failed to update category");
        return;
      }

      setCategories((previous) =>
        previous.map((category) =>
          category.id === editingCategory.id
            ? { ...data, active: category.active }
            : category
        )
      );

      showAlert("success", "Category updated successfully!");
      closeEditModal();
      setFormData({ name: "", description: "" });
    } catch (error) {
      console.error("Update category error:", error);
      showAlert("error", "Unable to update category");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Activate category ───
  const handleActivateCategory = async (id: number) => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        `/api/auth/categories/${id}/activate`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        showAlert("error", "Server error. Please try again.");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        showAlert("error", data?.message || "Failed to activate category");
        return;
      }

      setCategories((previous) =>
        previous.map((category) =>
          category.id === id
            ? { ...category, ...data, active: true }
            : category
        )
      );

      showAlert("success", "Category activated successfully!");
    } catch (error) {
      console.error("Activate category error:", error);
      showAlert("error", "Unable to activate category");
    }
  };

  // ─── Deactivate category ───
  const handleDeactivateCategory = async (id: number) => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        `/api/auth/categories/${id}/deactivate`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        showAlert("error", "Server error. Please try again.");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        showAlert("error", data?.message || "Failed to deactivate category");
        return;
      }

      setCategories((previous) =>
        previous.map((category) =>
          category.id === id
            ? { ...category, ...data, active: false }
            : category
        )
      );

      showAlert("success", "Category deactivated successfully!");
    } catch (error) {
      console.error("Deactivate category error:", error);
      showAlert("error", "Unable to deactivate category");
    }
  };

  // ─── Delete category ───
  const openDeleteModal = (category: Category) => {
    setDeleteModal({
      isOpen: true,
      categoryId: category.id,
      categoryName: category.name,
    });
  };

  const handleDeleteCategory = async () => {
    const { categoryId } = deleteModal;

    if (!categoryId) return;

    try {
      setIsDeleting(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(
        `/api/auth/categories/${categoryId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 204) {
        setCategories((previous) =>
          previous.filter((c) => c.id !== categoryId)
        );

        setDeleteModal(emptyDeleteModal);
        showAlert("success", "Category deleted successfully!");
        return;
      }

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text.substring(0, 200));
        showAlert("error", "Server error. Please try again.");
        setDeleteModal(emptyDeleteModal);
        return;
      }

      const data = await response.json();

      if (response.ok) {
        setCategories((previous) =>
          previous.filter((c) => c.id !== categoryId)
        );

        setDeleteModal(emptyDeleteModal);
        showAlert("success", "Category deleted successfully!");
      } else {
        showAlert("error", data?.message || "Failed to delete category");
        setDeleteModal(emptyDeleteModal);
      }
    } catch (error) {
      console.error("Delete category error:", error);
      showAlert("error", "Unable to delete category");
      setDeleteModal(emptyDeleteModal);
    } finally {
      setIsDeleting(false);
    }
  };

  // ─── Loading ───
  if (loading) {
    return (
      <DashboardLayout title="Service Categories">
        <div className="min-h-screen bg-slate-50">
          <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <div className="flex h-[50vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                <p className="text-[13px] text-slate-500">
                  Loading categories…
                </p>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Service Categories"
      description="Manage the services salons can offer and be booked for."
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={fetchCategories}
            className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="ml-2 flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add Category
          </button>
        </div>
      }
    >
      <div className="min-h-screen bg-slate-50">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Alert Notifications */}
          {alert && (
            <div
              className={`flex items-center gap-3 rounded-lg border p-3 ${
                alert.type === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {alert.type === "success" ? (
                <CheckCircleIcon className="h-5 w-5" />
              ) : (
                <ExclamationTriangleIcon className="h-5 w-5" />
              )}

              <span className="text-[13px] font-medium">
                {alert.message}
              </span>

              <button
                onClick={() => setAlert(null)}
                className="ml-auto opacity-50 hover:opacity-100"
              >
                <XCircleIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Stats Row */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-slate-500">
                Total Categories
              </p>
              <p className="mt-1 text-[24px] font-semibold text-slate-900">
                {stats.total}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-green-700">
                Active
              </p>
              <p className="mt-1 text-[24px] font-semibold text-green-700">
                {stats.active}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-red-700">
                Inactive
              </p>
              <p className="mt-1 text-[24px] font-semibold text-red-700">
                {stats.inactive}
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-sm flex-1">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-4 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {statusFilters.map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    filterStatus === status
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Category Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <TagIcon className="h-5 w-5" />
                      </div>

                      <h3 className="truncate text-[15px] font-semibold text-slate-900">
                        {category.name}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-1 text-[11px] font-medium ${
                        category.active
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      {category.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="mb-4 line-clamp-3 text-[13px] text-slate-500">
                    {category.description || "No description"}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex gap-2">
                    {category.active ? (
                      <button
                        onClick={() =>
                          handleDeactivateCategory(category.id)
                        }
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-200 px-3 py-2 text-[12px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                      >
                        <XCircleIcon className="h-4 w-4" />
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          handleActivateCategory(category.id)
                        }
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-green-50 px-3 py-2 text-[12px] font-medium text-green-700 transition-colors hover:bg-green-100"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Activate
                      </button>
                    )}

                    <button
                      onClick={() => openEditModal(category)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-200 px-3 py-2 text-[12px] font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      onClick={() => openDeleteModal(category)}
                      className="flex items-center justify-center rounded-md bg-red-50 px-3 py-2 text-red-700 transition-colors hover:bg-red-100"
                      title="Delete category"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty state */}
          {filteredCategories.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-center">
              <TagIcon className="mb-3 h-10 w-10 text-slate-300" />

              <p className="text-[15px] font-medium text-slate-900">
                {searchTerm || filterStatus !== "All"
                  ? "No categories found"
                  : "No categories yet"}
              </p>

              <p className="mt-1 text-[13px] text-slate-500">
                {searchTerm || filterStatus !== "All"
                  ? "Try adjusting your search or status filters."
                  : "Add your first category to get started."}
              </p>
            </div>
          )}

          {/* Add Category Modal */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[18px] font-semibold text-slate-900">
                    Add Category
                  </h3>

                  <button
                    onClick={() => setShowAddModal(false)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                <form
                  onSubmit={handleAddCategory}
                  className="space-y-4"
                >
                  <div>
                    <label className={labelClass}>
                      Category name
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
                      placeholder="e.g. Braiding"
                      required
                    />
                  </div>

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
                      placeholder="What this service covers"
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="flex-1 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex flex-1 items-center justify-center rounded-md bg-blue-600 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        "Add Category"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Category Modal */}
          {showEditModal && editingCategory && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[18px] font-semibold text-slate-900">
                    Edit Category
                  </h3>

                  <button
                    onClick={closeEditModal}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                <form
                  onSubmit={handleEditCategory}
                  className="space-y-4"
                >
                  <div>
                    <label className={labelClass}>
                      Category name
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
                      required
                    />
                  </div>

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
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeEditModal}
                      className="flex-1 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex flex-1 items-center justify-center rounded-md bg-blue-600 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        "Save changes"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteModal.isOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                <h3 className="text-[18px] font-semibold text-slate-900">
                  Delete Category
                </h3>

                <p className="mt-2 text-[13px] text-slate-600">
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-slate-900">
                    “{deleteModal.categoryName}”
                  </span>
                  ? This will permanently delete the category and cannot
                  be undone.
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setDeleteModal(emptyDeleteModal)}
                    className="flex-1 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleDeleteCategory}
                    disabled={isDeleting}
                    className="flex flex-1 items-center justify-center rounded-md bg-red-600 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isDeleting ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      "Delete"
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
