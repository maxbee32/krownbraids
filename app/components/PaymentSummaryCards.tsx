
import type { ElementType } from "react";
import { ArrowTrendingUpIcon } from "@heroicons/react/24/outline";

import { formatMoney } from "../../utils/paymentFormatters";

interface Props {
  title: string;
  amount: number | null;
  currency?: string;
  description: string;
  icon: ElementType;
  iconStyle: string;
  trend?: string;
}

export default function PaymentSummaryCard({
  title,
  amount,
  currency,
  description,
  icon: Icon,
  iconStyle,
  trend,
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {formatMoney(amount, currency)}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconStyle}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>

      {trend && (
        <div className="mt-4 flex items-center gap-1 text-xs font-medium text-emerald-600">
          <ArrowTrendingUpIcon className="h-4 w-4" />
          {trend}
        </div>
      )}
    </div>
  );
}
