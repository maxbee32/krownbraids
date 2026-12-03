
import type { PayoutStatus } from "../../types/payment";

interface Props {
  status: PayoutStatus;
}

const styles: Record<PayoutStatus, string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  FAILED: "bg-rose-50 text-rose-700",
};

export default function PayoutStatusBadge({ status }: Props) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
