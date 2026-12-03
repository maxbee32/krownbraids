
import type { BusinessType } from "../../types/payment";

interface Props {
  type: BusinessType;
}

export default function BusinessTypeBadge({ type }: Props) {
  return (
    <span
      className={`rounded-md px-2 py-1 text-xs font-medium ${
        type === "SALON"
          ? "bg-indigo-50 text-indigo-700"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {type === "SALON" ? "Salon" : "Supplier"}
    </span>
  );
}
