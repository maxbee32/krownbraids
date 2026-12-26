
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import SalonPhotos from "./SalonPhotos";

import {
  ChevronLeftIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  UserIcon,
  GlobeAltIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  PencilSquareIcon,
  MapPinIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

import DashboardLayout from "../../../components/DashboardLayout";

interface Salon {
  profileImageUrl?: string;
  coverImageUrl?: string;
  logoUrl?: string;
  id: number;
  name: string;
  ownerId: number;
  ownerFirstName: string;
  ownerLastName: string;
  ownerFullName: string;
  address: string;
  city: string;
  country: string;
  email: string;
  phoneNumber: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  website: string;
  description: string;
  postalCode: string;
  state: string;
  facebook: string;
  instagram: string;
  twitter: string;
}

type AlertType = "success" | "error" | "info";

const SectionCard = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <h3 className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-900">
      <span className="text-indigo-600">{icon}</span>
      {title}
    </h3>
    {children}
  </section>
);

const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
      {label}
    </dt>
    <dd className="mt-1 break-words text-sm text-slate-800">
      {value || "N/A"}
    </dd>
  </div>
);

export default function SalonDetailPage() {
  const router = useRouter();
  const params = useParams();
  const salonId = params.id as string;

  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [salon, setSalon] = useState<Salon | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const [alert, setAlert] = useState<{
    type: AlertType;
    message: string;
  } | null>(null);

  const showAlert = (type: AlertType, message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const fetchSalon = async () => {
    try {
      setLoading(true);
      setLoadError("");
      setSalon(null);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch(`/api/auth/salon/${salonId}`, {
        method: "GET",
        headers: {
          Authorization: "Bearer " + (token ?? "").trim().replace(/^Bearer\s+/i, ""),
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load salon.");
      if (String(data.id) !== String(salonId)) throw new Error("Unexpected salon returned.");
      setSalon(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load salon.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!salon) return;

    try {
      setProcessingId(salon.id);

      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/salon/approve", {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + (token ?? "").trim().replace(/^Bearer\s+/i, ""),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ salonId: salon.id }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("success", "Salon approved successfully!");
        await fetchSalon();
      } else {
        showAlert("error", data.message || "Failed to approve salon");
      }
    } catch (error) {
      console.error("Error approving salon:", error);
      showAlert("error", "Failed to approve salon");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async () => {
    if (!salon || !rejectReason.trim()) {
      showAlert("error", "Please provide a reason for rejection");
      return;
    }

    try {
      setProcessingId(salon.id);

      const token = localStorage.getItem("adminToken");

      const response = await fetch("/api/auth/salon/reject", {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + (token ?? "").trim().replace(/^Bearer\s+/i, ""),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          salonId: salon.id,
          rejectionReason: rejectReason,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("success", "Salon rejected successfully");
        setShowRejectModal(false);
        setRejectReason("");
        await fetchSalon();
      } else {
        showAlert("error", data.message || "Failed to reject salon");
      }
    } catch (error) {
      console.error("Error rejecting salon:", error);
      showAlert("error", "Failed to reject salon");
    } finally {
      setProcessingId(null);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/");
      return;
    }

    const pending = window.setTimeout(fetchSalon, 0);
    return () => window.clearTimeout(pending);
  }, [salonId, router]);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ACTIVE: "bg-emerald-100 text-emerald-700 border-emerald-200",
      PENDING_APPROVAL: "bg-amber-100 text-amber-700 border-amber-200",
      REJECTED: "bg-rose-100 text-rose-700 border-rose-200",
    };

    return styles[status] || styles.PENDING_APPROVAL;
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "Approved";
      case "PENDING_APPROVAL":
        return "Pending Review";
      case "REJECTED":
        return "Rejected";
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <CheckCircleIcon className="h-4 w-4" />;
      case "PENDING_APPROVAL":
        return <ClockIcon className="h-4 w-4" />;
      case "REJECTED":
        return <XCircleIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";

    try {
      return new Date(dateString).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };





  if (loading) {
    return (
      <DashboardLayout title="Salon Details" description="Loading salon information...">
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
            <p className="text-sm text-slate-500">
              Loading salon details...
            </p>
          </div>
        </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!salon) {
    return (
      <DashboardLayout title="Salon Details">
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <BuildingOfficeIcon className="h-7 w-7" />
          </div>

          <h2 className="text-lg font-semibold text-slate-900">
            Unable to load salon
          </h2>

          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {loadError || "Could not load this salon."}
          </p>

          <Link
            href="/dashboard/salons"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Back to Salons
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Salon Details"
      description="View and manage salon registration information."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchSalon}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Refresh
          </button>

          <Link
            href="/dashboard/salons"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Back
          </Link>

          <Link
            href={`/dashboard/salons/${salon.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <PencilSquareIcon className="h-4 w-4" />
            Edit Salon
          </Link>
        </div>
      }
    >
      {/* Alert */}
      {alert && (
        <div
          className={`flex items-center gap-3 rounded-lg border p-3 ${
            alert.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : alert.type === "info"
              ? "border-slate-200 bg-slate-50 text-slate-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {alert.type === "success" ? (
            <CheckCircleIcon className="h-5 w-5 shrink-0" />
          ) : (
            <XCircleIcon className="h-5 w-5 shrink-0" />
          )}

          <span className="text-sm font-medium">{alert.message}</span>

          <button
            onClick={() => setAlert(null)}
            className="ml-auto rounded p-1 opacity-60 transition-opacity hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <XCircleIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <SalonPhotos salon={salon} />
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-16 sm:w-16">
              <BuildingOfficeIcon className="h-8 w-8" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Salon registration
              </p>

              <h2 className="mt-1 truncate text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                {salon.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Owner: {salon.ownerFullName || ("Owner #" + salon.ownerId)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusBadge(
                salon.status
              )}`}
            >
              {getStatusIcon(salon.status)}
              {getStatusDisplay(salon.status)}
            </span>

            {salon.status === "PENDING_APPROVAL" && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleApprove}
                  disabled={processingId === salon.id}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                >
                  {processingId === salon.id ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" />
                  ) : (
                    <CheckCircleIcon className="h-4 w-4" />
                  )}
                  Approve
                </button>

                <button
                  onClick={() => setShowRejectModal(true)}
                  disabled={processingId === salon.id}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                >
                  <XCircleIcon className="h-4 w-4" />
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-400">Salon ID</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              #{salon.id}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Registration Date</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDate(salon.createdAt)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Last Updated</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDate(salon.updatedAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Details */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Business Information */}
        <SectionCard
          title="Business Information"
          icon={<BuildingOfficeIcon className="h-5 w-5" />}
        >
          <dl className="space-y-5">
            <InfoRow
              label="Description"
              value={salon.description || "No description provided."}
            />

            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Website
              </dt>

              <dd className="mt-1 break-all text-sm">
                {salon.website && /^https?:\/\//i.test(salon.website) ? (
                  <a
                    href={salon.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                  >
                    {salon.website}
                  </a>
                ) : (
                  <span className="text-slate-800">N/A</span>
                )}
              </dd>
            </div>
          </dl>
        </SectionCard>

        {/* Contact Information */}
        <SectionCard
          title="Contact Information"
          icon={<PhoneIcon className="h-5 w-5" />}
        >
          <dl className="space-y-5">
            <div className="flex items-start gap-3">
              <EnvelopeIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <InfoRow label="Email" value={salon.email} />
              </div>
            </div>

            <div className="flex items-start gap-3">
              <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <InfoRow label="Phone" value={salon.phoneNumber} />
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <InfoRow
                  label="Address"
                  value={[
                    salon.address,
                    salon.city,
                    salon.state,
                    salon.postalCode,
                    salon.country,
                  ]
                    .filter(Boolean)
                    .join(", ") || "N/A"}
                />
              </div>
            </div>
          </dl>
        </SectionCard>

        {/* Owner Information */}
        <SectionCard
          title="Owner Information"
          icon={<UserIcon className="h-5 w-5" />}
        >
          <dl className="grid gap-5 sm:grid-cols-2">
            <InfoRow
              label="Full Name"
              value={salon.ownerFullName || ("Owner #" + salon.ownerId)}
            />

            <InfoRow label="Owner ID" value={`#${salon.ownerId}`} />

            <InfoRow label="First Name" value={salon.ownerFirstName} />

            <InfoRow label="Last Name" value={salon.ownerLastName} />
          </dl>
        </SectionCard>

        {/* Social Media */}
        <SectionCard
          title="Social Media"
          icon={<GlobeAltIcon className="h-5 w-5" />}
        >
          <dl className="space-y-5">
            <InfoRow label="Facebook" value={salon.facebook} />
            <InfoRow label="Instagram" value={salon.instagram} />
            <InfoRow label="Twitter" value={salon.twitter} />
          </dl>
        </SectionCard>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <XCircleIcon className="h-5 w-5" />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Reject Salon
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  Provide a reason for rejecting this salon. This information
                  will be visible to the owner.
                </p>
              </div>
            </div>

            <textarea
              className="mt-5 w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="Enter rejection reason..."
              rows={4}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                }}
                disabled={processingId !== null}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleReject}
                disabled={!rejectReason.trim() || processingId !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processingId === salon.id ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <XCircleIcon className="h-4 w-4" />
                )}
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
