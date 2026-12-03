
"use client";

import { useState } from "react";
import {
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  CreditCardIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

export interface SupplierWithStatus {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  isActive: boolean | null;
  isVerified: boolean | null;
  createdAt: string | null;
  lastLogin: string | null;
  role: string | null;

  businessId: string | null;
  companyName: string | null;
  companyType: string | null;
  planName: string | null;
  billingCycle: string | null;

  status: string | null;
  onboardingStep: string | null;
  onboardingCompleted: boolean | null;

  paymentStatus: string | null;
  paymentReference: string | null;
  paymentCompletedAt: string | null;

  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;

  businessCreatedAt: string | null;
  businessUpdatedAt: string | null;
}

interface Props {
  supplier: SupplierWithStatus | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (businessId: string | null) => void | Promise<void>;
  onReject: (businessId: string | null) => void | Promise<void>;
  isWorking: boolean;
  onNotify?: (type: "success" | "error" | "info", message: string) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Row({
  icon,
  label,
  value,
  mono,
  accent,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string | null | undefined;
  mono?: boolean;
  accent?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <div className="flex shrink-0 items-center gap-2 text-slate-500">
        {icon && <span className="text-slate-400">{icon}</span>}
        <span className="text-xs">{label}</span>
      </div>

      <div
        className={`max-w-[60%] text-right text-xs font-medium ${
          mono ? "break-all font-mono text-[11px]" : ""
        } ${accent || "text-slate-900"}`}
      >
        {value || "—"}
      </div>
    </div>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      <div className="rounded-xl border border-slate-200 bg-white px-4">
        {children}
      </div>
    </section>
  );
}

export function SupplierDetailDrawer({
  supplier,
  isOpen,
  onClose,
  onApprove,
  onReject,
  isWorking,
  onNotify,
}: Props) {
  const [drawerAlert, setDrawerAlert] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const showDrawerAlert = (
    type: "success" | "error" | "info",
    message: string
  ) => {
    setDrawerAlert({ type, message });
    onNotify?.(type, message);
    setTimeout(() => setDrawerAlert(null), 5000);
  };

  if (!isOpen || !supplier) return null;

  const isActionable =
    supplier.status === "PENDING_APPROVAL" ||
    supplier.status === "PAYMENT_CONFIRMED";

  const handleApproveClick = async () => {
    if (!supplier.businessId) return;

    try {
      await onApprove(supplier.businessId);
    } catch (err) {
      console.error(err);
      showDrawerAlert("error", "Failed to approve supplier.");
    }
  };

  const handleRejectClick = async () => {
    if (!supplier.businessId) return;

    try {
      await onReject(supplier.businessId);
    } catch (err) {
      console.error(err);
      showDrawerAlert("error", "Failed to reject supplier.");
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer modal */}
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
        <div
          className="pointer-events-auto relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                {supplier.companyName || supplier.fullName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {supplier.status
                  ? supplier.status.replace(/_/g, " ")
                  : "—"}
              </p>
            </div>

            <button
              onClick={onClose}
              className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-6 overflow-y-auto bg-slate-50/70 p-5 sm:p-6">
            {/* Drawer alert */}
            {drawerAlert && (
              <div
                className={`flex items-center gap-3 rounded-lg border p-3 ${
                  drawerAlert.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : drawerAlert.type === "info"
                    ? "border-slate-200 bg-slate-100 text-slate-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {drawerAlert.type === "success" ? (
                  <CheckCircleIcon className="h-5 w-5 shrink-0" />
                ) : (
                  <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
                )}

                <span className="flex-1 text-xs font-medium">
                  {drawerAlert.message}
                </span>

                <button
                  onClick={() => setDrawerAlert(null)}
                  className="rounded p-1 opacity-60 transition-opacity hover:opacity-100"
                  aria-label="Dismiss"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Approval actions */}
            {isActionable && supplier.businessId && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={handleApproveClick}
                  disabled={isWorking}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isWorking ? (
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                  ) : (
                    <CheckCircleIcon className="h-4 w-4" />
                  )}
                  Approve Supplier
                </button>

                <button
                  onClick={handleRejectClick}
                  disabled={isWorking}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircleIcon className="h-4 w-4" />
                  Reject Supplier
                </button>
              </div>
            )}

            {/* Business details */}
            <SectionCard title="Business Details">
              <Row
                icon={<BuildingOfficeIcon className="h-4 w-4" />}
                label="Company"
                value={supplier.companyName}
              />
              <Row label="Type" value={supplier.companyType} />
              <Row
                icon={<EnvelopeIcon className="h-4 w-4" />}
                label="Email"
                value={supplier.email}
              />
              <Row
                icon={<PhoneIcon className="h-4 w-4" />}
                label="Phone"
                value={supplier.phone}
              />
              <Row
                label="Plan"
                value={
                  supplier.planName && supplier.billingCycle
                    ? `${supplier.planName} • ${supplier.billingCycle}`
                    : supplier.planName
                }
              />
            </SectionCard>

            {/* Account information */}
            <SectionCard title="Account Information">
              <Row label="Supplier ID" value={supplier.id} mono />
              <Row label="Business ID" value={supplier.businessId} mono />
              <Row
                label="Verified"
                value={supplier.isVerified ? "Yes" : "No"}
                accent={
                  supplier.isVerified
                    ? "text-emerald-700"
                    : "text-slate-500"
                }
              />
              <Row
                label="Active"
                value={supplier.isActive ? "Yes" : "No"}
                accent={
                  supplier.isActive
                    ? "text-emerald-700"
                    : "text-rose-700"
                }
              />
              <Row
                icon={<CalendarIcon className="h-4 w-4" />}
                label="Registered"
                value={formatDate(supplier.createdAt)}
              />
              <Row
                label="Last login"
                value={formatDate(supplier.lastLogin)}
              />
            </SectionCard>

            {/* Onboarding */}
            <SectionCard title="Onboarding Progress">
              <Row label="Step" value={supplier.onboardingStep} />
              <Row
                label="Completed"
                value={supplier.onboardingCompleted ? "Yes" : "No"}
                accent={
                  supplier.onboardingCompleted
                    ? "text-emerald-700"
                    : "text-amber-700"
                }
              />
              <Row
                label="Business created"
                value={formatDate(supplier.businessCreatedAt)}
              />
              <Row
                label="Last updated"
                value={formatDate(supplier.businessUpdatedAt)}
              />
            </SectionCard>

            {/* Payment */}
            <SectionCard title="Payment History">
              <Row
                icon={<CreditCardIcon className="h-4 w-4" />}
                label="Status"
                value={supplier.paymentStatus}
                accent={
                  supplier.paymentStatus === "SUCCESS"
                    ? "text-emerald-700"
                    : supplier.paymentStatus === "PENDING"
                    ? "text-amber-700"
                    : "text-slate-600"
                }
              />
              <Row
                label="Reference"
                value={supplier.paymentReference}
                mono
              />
              <Row
                label="Paid at"
                value={formatDate(supplier.paymentCompletedAt)}
              />
            </SectionCard>

            {/* Subscription */}
            <SectionCard title="Subscription">
              <Row
                label="Start"
                value={formatDate(supplier.subscriptionStartDate)}
              />
              <Row
                label="End"
                value={formatDate(supplier.subscriptionEndDate)}
              />
            </SectionCard>
          </div>
        </div>
      </div>
    </>
  );
}
