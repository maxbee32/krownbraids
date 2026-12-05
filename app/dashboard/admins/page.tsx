
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ArrowPathIcon,
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
  XMarkIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  PhoneIcon,
  ExclamationTriangleIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../components/DashboardLayout";

interface Admin {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: "SUPER_ADMIN" | "ADMIN" | string;
  status: "ACTIVE" | "INACTIVE" | string;
  createdAt?: string;
  profileUpdated?: boolean;
}

type ModalMode = "view" | "edit" | "add" | null;

const API_URL = "/api/auth/add-admin";

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("adminToken");
  };

  const getHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  });

  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  const fetchAdmins = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const token = getToken();

      if (!token) {
        setErrorMessage("Your session has expired. Please sign in again.");
        return;
      }

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load administrators.");
      }

      const records = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
          ? result.data
          : [];

      // Only display administrator accounts on this page.
      const adminRecords = records.filter(
        (item: Admin) =>
          item.role === "ADMIN" || item.role === "SUPER_ADMIN"
      );

      setAdmins(adminRecords);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load administrators."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const pending = window.setTimeout(fetchAdmins, 0);
    return () => window.clearTimeout(pending);
  }, [fetchAdmins]);

  const filteredAdmins = useMemo(() => {
    return admins.filter((admin) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        admin.fullName?.toLowerCase().includes(search) ||
        admin.email?.toLowerCase().includes(search) ||
        admin.phoneNumber?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" || admin.status === statusFilter;

      const matchesRole =
        roleFilter === "ALL" || admin.role === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [admins, searchTerm, statusFilter, roleFilter]);

  const totalAdmins = admins.length;
  const activeAdmins = admins.filter(
    (admin) => admin.status === "ACTIVE"
  ).length;
  const inactiveAdmins = admins.filter(
    (admin) => admin.status === "INACTIVE"
  ).length;
  const superAdmins = admins.filter(
    (admin) => admin.role === "SUPER_ADMIN"
  ).length;

  const openAddModal = () => {
    clearMessages();
    setFormData({
      fullName: "",
      email: "",
      phoneNumber: "",
    });
    setSelectedAdmin(null);
    setModalMode("add");
  };

  const openViewModal = (admin: Admin) => {
    clearMessages();
    setSelectedAdmin(admin);
    setModalMode("view");
  };

  const openEditModal = (admin: Admin) => {
    clearMessages();
    setSelectedAdmin(admin);
    setFormData({
      fullName: admin.fullName || "",
      email: admin.email || "",
      phoneNumber: admin.phoneNumber || "",
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    if (submitting) return;
    setModalMode(null);
    setSelectedAdmin(null);
  };

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddAdmin = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessages();

    if (!formData.fullName.trim() || !formData.email.trim()) {
      setErrorMessage("Full name and email address are required.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phoneNumber: formData.phoneNumber.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to create administrator.");
      }

      setModalMode(null);
      setSuccessMessage("Administrator created successfully.");
      await fetchAdmins(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating the administrator."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateAdmin = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessages();

    if (!selectedAdmin) return;

    if (!formData.fullName.trim() || !formData.email.trim()) {
      setErrorMessage("Full name and email address are required.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/${selectedAdmin.id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phoneNumber: formData.phoneNumber.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update administrator.");
      }

      setModalMode(null);
      setSelectedAdmin(null);
      setSuccessMessage("Administrator updated successfully.");
      await fetchAdmins(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the administrator."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (admin: Admin) => {
    clearMessages();

    const newStatus =
      admin.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "ACTIVE" ? "activate" : "deactivate"
      } ${admin.fullName}?`
    );

    if (!confirmed) return;

    setActionLoading(admin.id);

    try {
      const response = await fetch(
        `${API_URL}/${admin.id}?status=${newStatus}`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update account status.");
      }

      setSuccessMessage(
        `Administrator ${newStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`
      );

      await fetchAdmins(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update administrator status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteAdmin = async (admin: Admin) => {
    clearMessages();

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${admin.fullName}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionLoading(admin.id);

    try {
      const response = await fetch(`${API_URL}/${admin.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Unable to delete administrator.");
      }

      setSuccessMessage("Administrator deleted successfully.");
      await fetchAdmins(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete administrator."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  return (
    <DashboardLayout
      title="Admin Management"
      description="Manage administrator accounts, access and account status."
    >
      <div className="space-y-6 pb-10">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="h-6 w-6 text-blue-600" />
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Administrator Directory
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              View and manage users with administrative privileges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => fetchAdmins(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ArrowPathIcon
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <PlusIcon className="h-4 w-4" />
              Add Administrator
            </button>
          </div>
        </div>

        {/* Alerts */}
        {successMessage && (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" />
            <p className="flex-1 text-sm font-medium text-emerald-800">
              {successMessage}
            </p>
            <button
              onClick={() => setSuccessMessage("")}
              className="text-emerald-600 hover:text-emerald-800"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
            <p className="flex-1 text-sm font-medium text-red-800">
              {errorMessage}
            </p>
            <button
              onClick={() => setErrorMessage("")}
              className="text-red-600 hover:text-red-800"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Administrators"
            value={totalAdmins}
            icon={<UserGroupIcon className="h-5 w-5" />}
            iconClass="bg-blue-50 text-blue-600"
            description="All administrator accounts"
          />

          <StatCard
            label="Active Administrators"
            value={activeAdmins}
            icon={<CheckCircleIcon className="h-5 w-5" />}
            iconClass="bg-emerald-50 text-emerald-600"
            description="Accounts currently active"
          />

          <StatCard
            label="Inactive Administrators"
            value={inactiveAdmins}
            icon={<XCircleIcon className="h-5 w-5" />}
            iconClass="bg-amber-50 text-amber-600"
            description="Accounts currently inactive"
          />

          <StatCard
            label="Super Administrators"
            value={superAdmins}
            icon={<ShieldCheckIcon className="h-5 w-5" />}
            iconClass="bg-violet-50 text-violet-600"
            description="Highest privilege accounts"
          />
        </div>

        {/* Directory */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Administrators
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredAdmins.length} account
                  {filteredAdmins.length === 1 ? "" : "s"} found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 sm:w-72">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search administrators..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="relative">
                  <select
                    value={roleFilter}
                    onChange={(event) => setRoleFilter(event.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-44"
                  >
                    <option value="ALL">All roles</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>

                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
                  >
                    <option value="ALL">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Administrator
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Role
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Date Added
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <ArrowPathIcon className="mx-auto h-7 w-7 animate-spin text-blue-600" />
                      <p className="mt-3 text-sm text-slate-500">
                        Loading administrators...
                      </p>
                    </td>
                  </tr>
                ) : filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <UserGroupIcon className="h-6 w-6 text-slate-400" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        No administrators found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try changing your search or filter settings.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin) => (
                    <tr
                      key={admin.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                            {getInitials(admin.fullName || "AD")}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {admin.fullName}
                            </p>
                            <p className="truncate text-sm text-slate-500">
                              {admin.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <RoleBadge role={admin.role} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={admin.status} />
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(admin.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <ActionButton
                            title="View administrator"
                            onClick={() => openViewModal(admin)}
                          >
                            <EyeIcon className="h-4 w-4" />
                          </ActionButton>

                          <ActionButton
                            title="Edit administrator"
                            onClick={() => openEditModal(admin)}
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </ActionButton>

                          <ActionButton
                            title={
                              admin.status === "ACTIVE"
                                ? "Deactivate administrator"
                                : "Activate administrator"
                            }
                            onClick={() => handleToggleStatus(admin)}
                            disabled={actionLoading === admin.id}
                          >
                            {admin.status === "ACTIVE" ? (
                              <XCircleIcon className="h-4 w-4 text-amber-600" />
                            ) : (
                              <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                            )}
                          </ActionButton>

                          <ActionButton
                            title="Delete administrator"
                            onClick={() => handleDeleteAdmin(admin)}
                            disabled={actionLoading === admin.id}
                            danger
                          >
                            <TrashIcon className="h-4 w-4" />
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && filteredAdmins.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Showing {filteredAdmins.length} of {totalAdmins} administrators
              </p>
              <p className="text-xs text-slate-400">
                Administrator account management
              </p>
            </div>
          )}
        </div>

        {/* Modal */}
        {modalMode && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {modalMode === "add"
                      ? "Add Administrator"
                      : modalMode === "edit"
                        ? "Edit Administrator"
                        : "Administrator Details"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {modalMode === "add"
                      ? "Create a new administrator account."
                      : modalMode === "edit"
                        ? "Update administrator contact information."
                        : "Review administrator account information."}
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              {modalMode === "view" && selectedAdmin ? (
                <div className="space-y-5 p-6">
                  <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                      {getInitials(selectedAdmin.fullName || "AD")}
                    </div>

                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {selectedAdmin.fullName}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        Administrator account
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <RoleBadge role={selectedAdmin.role} />
                        <StatusBadge status={selectedAdmin.status} />
                      </div>
                    </div>
                  </div>

                  <DetailRow
                    icon={<EnvelopeIcon className="h-4 w-4" />}
                    label="Email address"
                    value={selectedAdmin.email}
                  />

                  <DetailRow
                    icon={<PhoneIcon className="h-4 w-4" />}
                    label="Phone number"
                    value={selectedAdmin.phoneNumber || "Not provided"}
                  />

                  <DetailRow
                    icon={<ClockIcon className="h-4 w-4" />}
                    label="Date added"
                    value={formatDate(selectedAdmin.createdAt)}
                  />

                  <div className="flex justify-end border-t border-slate-200 pt-5">
                    <button
                      onClick={() => openEditModal(selectedAdmin)}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                      Edit Administrator
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={
                    modalMode === "add"
                      ? handleAddAdmin
                      : handleUpdateAdmin
                  }
                  className="space-y-5 p-6"
                >
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Full name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter full name"
                      required
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Email address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="admin@example.com"
                      required
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Phone number
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {modalMode === "add" && (
                    <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                      <div className="flex gap-2">
                        <ShieldCheckIcon className="h-5 w-5 flex-shrink-0 text-blue-600" />
                        <p className="text-xs leading-5 text-blue-800">
                          The administrator role is assigned by the backend
                          when this account is created. Confirm that your
                          endpoint creates an ADMIN account.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={submitting}
                      className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting && (
                        <ArrowPathIcon className="h-4 w-4 animate-spin" />
                      )}
                      {submitting
                        ? "Saving..."
                        : modalMode === "add"
                          ? "Create Administrator"
                          : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

/* ---------------------------------------------
   Reusable components
---------------------------------------------- */

function StatCard({
  label,
  value,
  icon,
  iconClass,
  description,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconClass: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className={`rounded-lg p-2.5 ${iconClass}`}>{icon}</div>
      </div>

      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const isSuperAdmin = role === "SUPER_ADMIN";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        isSuperAdmin
          ? "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200"
          : "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200"
      }`}
    >
      <ShieldCheckIcon className="h-3.5 w-3.5" />
      {isSuperAdmin ? "Super Admin" : "Admin"}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const active = status === "ACTIVE";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
          : "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function ActionButton({
  children,
  title,
  onClick,
  disabled = false,
  danger = false,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
        danger
          ? "text-slate-400 hover:bg-red-50 hover:text-red-600"
          : "text-slate-500 hover:bg-blue-50 hover:text-blue-600"
      }`}
    >
      {children}
    </button>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400">{icon}</div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}
