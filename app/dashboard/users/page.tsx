
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
  UserIcon,
  UserPlusIcon,
  EnvelopeIcon,
  PhoneIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import DashboardLayout from "../../components/DashboardLayout";

interface User {
  id: number | string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  status: string;
  createdAt?: string;
  profileUpdated?: boolean;
}

// ─── Helpers ───
const normalizeStatus = (status: string): string => {
  if (!status) return "INACTIVE";
  return status.toUpperCase();
};

const isUserActive = (status: string): boolean =>
  normalizeStatus(status) === "ACTIVE";

const formatRole = (role: string): string => {
  if (!role) return "user";
  return role.toLowerCase().replace(/_/g, " ");
};

const getRoleBadgeClass = (role: string): string => {
  const normalizedRole = role?.toUpperCase() || "USER";

  const styles: Record<string, string> = {
    SUPER_ADMIN: "bg-purple-50 text-purple-700 border-purple-200",
    ADMIN: "bg-blue-50 text-blue-700 border-blue-200",
    USER: "bg-slate-100 text-slate-600 border-slate-200",
    SALON_OWNER: "bg-cyan-50 text-cyan-700 border-cyan-200",
    SUPPLIER: "bg-indigo-50 text-indigo-700 border-indigo-200",
  };

  return styles[normalizedRole] || styles.USER;
};

const getStatusBadge = (active: boolean): string =>
  active
    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
    : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100";

const inputClass =
  "w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

const labelClass =
  "mb-1.5 block text-[12px] font-medium text-slate-600";

export default function UsersPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
  });

  const [editFormData, setEditFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    role: "",
  });

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const roleFilters = [
    "All",
    "SUPER_ADMIN",
    "ADMIN",
    "USER",
    "SALON_OWNER",
    "SUPPLIER",
  ];

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  // ─── Fetch users ───
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);

      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/add-admin", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();

        let usersData = data.data || data || [];

        if (!Array.isArray(usersData)) {
          usersData = [];
        }

        setUsers(usersData);

        // Keep the open modal in sync with fresh data
        if (selectedUser) {
          const updatedUser = usersData.find(
            (u: User) => u.id === selectedUser.id
          );

          if (updatedUser) {
            setSelectedUser(updatedUser);

            setEditFormData({
              fullName: updatedUser.fullName || "",
              email: updatedUser.email || "",
              phoneNumber: updatedUser.phoneNumber || "",
              role: updatedUser.role || "",
            });
          }
        }
      } else {
        const errorData = await response.json();
        showAlert(
          "error",
          errorData.message || "Failed to fetch users"
        );
      }
    } catch (error) {
      console.error("Fetch users error:", error);
      showAlert(
        "error",
        "Failed to fetch users. Please try again."
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    const pending = window.setTimeout(() => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      fetchUsers();
      setLoading(false);

      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, 0);
    return () => window.clearTimeout(pending);
  }, [router]);

  // ─── Add user ───
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.email) {
      showAlert("error", "Full name and email are required");
      return;
    }

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/add-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
        }),
      });

      const contentType = response.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        showAlert(
          "error",
          "Service unavailable. Please try again later."
        );
        return;
      }

      const data = await response.json();

      if (response.ok) {
        showAlert(
          "success",
          "User added successfully! A temporary password has been sent to their email."
        );

        setShowAddModal(false);

        setFormData({
          fullName: "",
          email: "",
          phoneNumber: "",
        });

        fetchUsers();
      } else {
        showAlert(
          "error",
          data.message || "Failed to add user"
        );
      }
    } catch (error) {
      console.error("Add user error:", error);
      showAlert(
        "error",
        "Failed to add user. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Update user ───
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        `/api/auth/add-admin/${selectedUser?.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            fullName: editFormData.fullName,
            email: editFormData.email,
            phoneNumber: editFormData.phoneNumber,
          }),
        }
      );

      const contentType = response.headers.get("content-type");

      if (
        !contentType ||
        !contentType.includes("application/json")
      ) {
        if (response.ok) {
          showAlert("success", "User updated successfully!");
          setIsEditing(false);
          await fetchUsers();
          setShowViewModal(false);
          return;
        } else {
          showAlert(
            "error",
            "Failed to update user. Please try again."
          );
          return;
        }
      }

      const data = await response.json();

      if (response.ok) {
        showAlert("success", "User updated successfully!");
        setIsEditing(false);
        await fetchUsers();
        setShowViewModal(false);
      } else {
        showAlert(
          "error",
          data.message || "Failed to update user"
        );
      }
    } catch (error) {
      console.error("Update user error:", error);

      if (
        error instanceof SyntaxError &&
        error.message.includes("Unexpected end of JSON")
      ) {
        showAlert("success", "User updated successfully!");
        setIsEditing(false);
        await fetchUsers();
        setShowViewModal(false);
      } else {
        showAlert(
          "error",
          "Failed to update user. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Delete user ───
  const requestDelete = (user: User) => {
    setDeleteTarget(user);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const id = deleteTarget.id;

    try {
      setIsDeleting(true);

      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        `/api/auth/add-admin/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get("content-type");

      if (
        !contentType ||
        !contentType.includes("application/json")
      ) {
        if (response.ok) {
          showAlert("success", "User deleted successfully!");
          setShowViewModal(false);
          setDeleteTarget(null);
          fetchUsers();
          return;
        }

        showAlert(
          "error",
          "Service unavailable. Please try again later."
        );
        return;
      }

      const data = await response.json();

      if (response.ok) {
        showAlert("success", "User deleted successfully!");
        setShowViewModal(false);
        setDeleteTarget(null);
        fetchUsers();
      } else {
        showAlert(
          "error",
          data.message || "Failed to delete user"
        );
      }
    } catch (error) {
      console.error("Delete user error:", error);
      showAlert(
        "error",
        "Failed to delete user. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // ─── Toggle status ───
  const handleToggleStatus = async (
    id: number | string,
    currentStatus: string
  ) => {
    const isCurrentlyActive =
      normalizeStatus(currentStatus) === "ACTIVE";

    const newStatusString = isCurrentlyActive
      ? "INACTIVE"
      : "ACTIVE";

    try {
      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        `/api/auth/add-admin/${id}?status=${newStatusString}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const contentType = response.headers.get("content-type");

      if (
        !contentType ||
        !contentType.includes("application/json")
      ) {
        if (response.ok) {
          showAlert(
            "success",
            `User ${newStatusString.toLowerCase()}d successfully!`
          );

          await fetchUsers();
          return;
        }

        showAlert(
          "error",
          "Service unavailable. Please try again later."
        );
        return;
      }

      const data = await response.json();

      if (response.ok) {
        showAlert(
          "success",
          `User ${newStatusString.toLowerCase()}d successfully!`
        );

        await fetchUsers();
      } else {
        showAlert(
          "error",
          data.message ||
            `Failed to ${newStatusString.toLowerCase()} user`
        );
      }
    } catch (error) {
      console.error("Toggle status error:", error);
      showAlert(
        "error",
        "Failed to update user status. Please try again."
      );
    }
  };

  // ─── Open view modal ───
  const handleViewUser = (user: User) => {
    setSelectedUser(user);

    setEditFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      role: user.role || "",
    });

    setIsEditing(false);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setIsEditing(false);
  };

  // ─── Filtering & Stats ───
  const filteredUsers = users.filter((user) => {
    const q = searchTerm.toLowerCase();

    const matchesSearch =
      user.fullName?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q);

    const matchesRole =
      filterRole === "All" ||
      user.role?.toUpperCase() === filterRole;

    return matchesSearch && matchesRole;
  });

  const stats = {
    total: users.length,
    active: users.filter((u) => isUserActive(u.status)).length,
    admins: users.filter((u) => {
      const role = u.role?.toUpperCase() || "";

      return role === "SUPER_ADMIN" || role === "ADMIN";
    }).length,
    inactive: users.filter((u) => !isUserActive(u.status)).length,
  };

  // ─── Loading State ───
  if (loading) {
    return (
      <DashboardLayout title="Users">
        <div className="min-h-screen bg-slate-50">
          <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <div className="flex h-[50vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                <p className="text-[13px] text-slate-500">
                  Loading users…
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
      title="Users"
      description="Manage admin accounts, roles and access."
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={fetchUsers}
            disabled={loadingUsers}
            className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${
                loadingUsers ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="ml-2 flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-blue-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add User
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
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-slate-500">
                Total Users
              </p>
              <p className="mt-1 text-[24px] font-semibold text-slate-900">
                {stats.total}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-emerald-700">
                Active
              </p>
              <p className="mt-1 text-[24px] font-semibold text-emerald-700">
                {stats.active}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[12px] font-medium uppercase tracking-wider text-blue-700">
                Admins
              </p>
              <p className="mt-1 text-[24px] font-semibold text-blue-700">
                {stats.admins}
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
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-4 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {roleFilters.map((role) => (
                <button
                  key={role}
                  onClick={() => setFilterRole(role)}
                  className={`rounded-md px-3 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                    filterRole === role
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {role === "All" ? "All" : formatRole(role)}
                </button>
              ))}
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {loadingUsers && users.length === 0 ? (
              <div className="flex items-center justify-center py-16">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3 font-medium">User</th>
                      <th className="px-4 py-3 font-medium">Contact</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => {
                      const active = isUserActive(user.status);
                      const isSuperAdmin =
                        user.role?.toUpperCase() === "SUPER_ADMIN";

                      return (
                        <tr
                          key={user.id}
                          className="border-b border-slate-100 last:border-0 hover:bg-blue-50/40"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-semibold ${
                                  isSuperAdmin
                                    ? "bg-purple-50 text-purple-700"
                                    : "bg-blue-50 text-blue-700"
                                }`}
                              >
                                {user.fullName?.charAt(0) || "U"}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-medium text-slate-900">
                                  {user.fullName}

                                  {isSuperAdmin && (
                                    <span className="ml-1.5 text-purple-600">
                                      ★
                                    </span>
                                  )}
                                </p>

                                {user.createdAt && (
                                  <p className="text-[12px] text-slate-500">
                                    Added{" "}
                                    {new Date(
                                      user.createdAt
                                    ).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            <p className="text-[13px] text-slate-600">
                              {user.email}
                            </p>
                            <p className="text-[12px] text-slate-400">
                              {user.phoneNumber || "—"}
                            </p>
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-1 text-[11px] font-medium capitalize ${getRoleBadgeClass(
                                user.role
                              )}`}
                            >
                              {formatRole(user.role)}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <button
                              onClick={() =>
                                handleToggleStatus(
                                  user.id,
                                  user.status
                                )
                              }
                              title={
                                active
                                  ? "Click to deactivate"
                                  : "Click to activate"
                              }
                              className={`inline-flex items-center rounded-full border px-2 py-1 text-[11px] font-medium transition-colors ${getStatusBadge(
                                active
                              )}`}
                            >
                              {normalizeStatus(user.status)}
                            </button>
                          </td>

                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleViewUser(user)}
                                className="rounded p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                                title="View / Edit"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </button>

                              <button
                                onClick={() =>
                                  handleToggleStatus(
                                    user.id,
                                    user.status
                                  )
                                }
                                className="rounded p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                                title={
                                  active ? "Deactivate" : "Activate"
                                }
                              >
                                {active ? (
                                  <XCircleIcon className="h-4 w-4" />
                                ) : (
                                  <CheckCircleIcon className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                onClick={() => requestDelete(user)}
                                className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                                title="Delete"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Empty state */}
          {filteredUsers.length === 0 && !loadingUsers && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-center">
              <UserPlusIcon className="mb-3 h-10 w-10 text-slate-400" />

              <p className="text-[15px] font-medium text-slate-900">
                No users found
              </p>

              <p className="mt-1 text-[13px] text-slate-500">
                Try adjusting your search or role filters.
              </p>
            </div>
          )}

          {/* Add User Modal */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[18px] font-semibold text-slate-900">
                    Add User
                  </h3>

                  <button
                    onClick={() => setShowAddModal(false)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                <form
                  onSubmit={handleAddUser}
                  className="space-y-4"
                >
                  <div>
                    <label className={labelClass}>Full name</label>

                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            fullName: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Email</label>

                    <div className="relative">
                      <EnvelopeIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            email: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Phone number</label>

                    <div className="relative">
                      <PhoneIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="tel"
                        value={formData.phoneNumber}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            phoneNumber: e.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="+44 20 1234 5678"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-[12px] text-blue-800">
                    <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />

                    <span>
                      Role and temporary password will be assigned by
                      the system automatically.
                    </span>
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
                        "Add User"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* View / Edit User Modal */}
          {showViewModal && selectedUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[18px] font-semibold text-slate-900">
                    {isEditing ? "Edit User" : "User Details"}
                  </h3>

                  <button
                    onClick={closeViewModal}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                {!isEditing ? (
                  <div className="space-y-4">
                    <div className="mb-2 flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-[18px] font-semibold text-blue-700">
                        {selectedUser.fullName?.charAt(0) || "U"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-semibold text-slate-900">
                          {selectedUser.fullName || "N/A"}

                          {selectedUser.role?.toUpperCase() ===
                            "SUPER_ADMIN" && (
                            <span className="ml-1.5 text-purple-600">
                              ★
                            </span>
                          )}
                        </p>

                        <p className="truncate text-[12px] text-slate-500">
                          {selectedUser.email || "N/A"}
                        </p>
                      </div>
                    </div>

                    <dl className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                      <div className="flex items-center justify-between px-3 py-2.5">
                        <dt className="text-[12px] font-medium text-slate-500">
                          Phone
                        </dt>

                        <dd className="text-[13px] text-slate-900">
                          {selectedUser.phoneNumber || "N/A"}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between px-3 py-2.5">
                        <dt className="text-[12px] font-medium text-slate-500">
                          Role
                        </dt>

                        <dd>
                          <span
                            className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium capitalize ${getRoleBadgeClass(
                              selectedUser.role
                            )}`}
                          >
                            {formatRole(selectedUser.role)}
                          </span>
                        </dd>
                      </div>

                      <div className="flex items-center justify-between px-3 py-2.5">
                        <dt className="text-[12px] font-medium text-slate-500">
                          Status
                        </dt>

                        <dd>
                          <span
                            className={`inline-flex rounded-full border px-2 py-1 text-[11px] font-medium ${
                              isUserActive(selectedUser.status)
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-red-200 bg-red-50 text-red-700"
                            }`}
                          >
                            {normalizeStatus(selectedUser.status)}
                          </span>
                        </dd>
                      </div>

                      {selectedUser.createdAt && (
                        <div className="flex items-center justify-between px-3 py-2.5">
                          <dt className="text-[12px] font-medium text-slate-500">
                            Created
                          </dt>

                          <dd className="text-[13px] text-slate-900">
                            {new Date(
                              selectedUser.createdAt
                            ).toLocaleDateString()}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-blue-700"
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                        Edit User
                      </button>

                      <button
                        onClick={() => requestDelete(selectedUser)}
                        className="flex items-center justify-center rounded-md bg-red-50 px-4 py-2.5 text-red-700 transition-colors hover:bg-red-100"
                        title="Delete"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      onClick={() =>
                        handleToggleStatus(
                          selectedUser.id,
                          selectedUser.status
                        )
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                      {isUserActive(selectedUser.status) ? (
                        <>
                          <XCircleIcon className="h-4 w-4" />
                          Deactivate account
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="h-4 w-4" />
                          Activate account
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleUpdateUser}
                    className="space-y-4"
                  >
                    <div>
                      <label className={labelClass}>Full name</label>

                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                        <input
                          type="text"
                          value={editFormData.fullName}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              fullName: e.target.value,
                            })
                          }
                          className={inputClass}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Email</label>

                      <div className="relative">
                        <EnvelopeIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                        <input
                          type="email"
                          value={editFormData.email}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              email: e.target.value,
                            })
                          }
                          className={inputClass}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Phone number</label>

                      <div className="relative">
                        <PhoneIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                        <input
                          type="tel"
                          value={editFormData.phoneNumber}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              phoneNumber: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Role</label>

                      <select
                        value={editFormData.role}
                        onChange={(e) =>
                          setEditFormData({
                            ...editFormData,
                            role: e.target.value,
                          })
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="USER">User</option>
                        <option value="ADMIN">Admin</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="SALON_OWNER">Salon Owner</option>
                        <option value="SUPPLIER">Supplier</option>
                      </select>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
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
                )}
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteTarget && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                <h3 className="text-[18px] font-semibold text-slate-900">
                  Delete User
                </h3>

                <p className="mt-2 text-[13px] text-slate-600">
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-slate-900">
                    {deleteTarget.fullName}
                  </span>
                  ? This action cannot be undone.
                </p>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setDeleteTarget(null)}
                    className="flex-1 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={confirmDelete}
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
