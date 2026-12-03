
import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import type { FinancialPeriod } from "../../types/payment";

interface Props {
  period: FinancialPeriod;
  onChange: (period: FinancialPeriod) => void;
}

const periods: { label: string; value: FinancialPeriod }[] = [
  { label: "All time", value: "ALL" },
  { label: "Today", value: "TODAY" },
  { label: "7 days", value: "7D" },
  { label: "30 days", value: "30D" },
];

export default function FinancialPeriodFilter({
  period,
  onChange,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <CalendarDaysIcon className="h-5 w-5 text-slate-400" />
        Financial overview
      </div>

      <div className="flex flex-wrap gap-2">
        {periods.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
              period === item.value
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
