
import type { ElementType } from "react";

import type {
  BusinessType,
  FinancialSummary,
} from "../../types/payment";

import { formatMoney } from "../../utils/paymentFormatters";
import BusinessTypeBadge from "./BusinessTypeBadge";

interface Props {
  title: string;
  type: BusinessType;
  icon: ElementType;
  financials: FinancialSummary;
  transactions: number;
}

export default function BusinessBreakdown({
  title,
  type,
  icon: Icon,
  financials,
  transactions,
}: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div
            className={`rounded-lg p-3 ${
              type === "SALON"
                ? "bg-indigo-50 text-indigo-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <Icon className="h-6 w-6" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              {title}
            </h3>

            <p className="text-xs text-slate-500">
              {transactions} successful transactions
            </p>
          </div>
        </div>

        <BusinessTypeBadge type={type} />
      </div>

      <div className="grid grid-cols-2 gap-4 p-5">
        <div>
          <p className="text-xs text-slate-500">
            Gross transaction volume
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {formatMoney(financials.gross)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Business earnings
          </p>
          <p className="mt-1 text-lg font-bold text-emerald-700">
            {formatMoney(financials.businessEarnings)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Platform commission
          </p>
          <p className="mt-1 text-lg font-semibold text-indigo-700">
            {formatMoney(financials.commission)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Total paid out
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatMoney(financials.paidOut)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3">
        <span className="text-xs text-slate-500">
          Pending payout
        </span>

        <span className="text-sm font-semibold text-amber-700">
          {formatMoney(financials.pendingPayout)}
        </span>
      </div>
    </div>
  );
}
