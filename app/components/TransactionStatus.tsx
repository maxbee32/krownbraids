
import {
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ArrowsRightLeftIcon,
} from "@heroicons/react/24/outline";

import type { PaymentStatus } from "../../types/payment";

interface Props {
  status: PaymentStatus;
}

const styles: Record<PaymentStatus, string> = {
  SUCCESSFUL: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  FAILED: "bg-rose-50 text-rose-700 ring-rose-600/20",
  REFUNDED: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

const icons = {
  SUCCESSFUL: CheckCircleIcon,
  PENDING: ClockIcon,
  FAILED: XCircleIcon,
  REFUNDED: ArrowsRightLeftIcon,
};

export default function TransactionStatus({ status }: Props) {
  const Icon = icons[status];

  const label =
    status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}
