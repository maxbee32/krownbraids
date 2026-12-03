
import { ChartBarIcon } from "@heroicons/react/24/outline";
import type { FinancialSummary } from "../../types/payment";
import { formatMoney } from "../../utils/paymentFormatters";

interface Props {
  financials: FinancialSummary;
}

export default function RevenueDistribution({ financials }: Props) {
  const commissionPercentage = financials.gross
    ? (financials.commission / financials.gross) * 100
    : 0;

  const earningsPercentage = financials.gross
    ? (financials.businessEarnings / financials.gross) * 100
    : 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <ChartBarIcon className="h-5 w-5 text-slate-500" />
        <div>
          <h2 className="font-semibold text-slate-900">
            Revenue distribution
          </h2>
          <p className="text-xs text-slate-500">
            How successful transaction value is distributed
          </p>
        </div>
      </div>

      <div className="mb-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="bg-indigo-600"
          style={{ width: `${commissionPercentage}%` }}
        />
        <div
          className="bg-emerald-500"
          style={{ width: `${earningsPercentage}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-sm bg-indigo-600" />
          <div>
            <p className="text-xs text-slate-500">
              Platform commission
            </p>
            <p className="font-semibold text-slate-900">
              {formatMoney(financials.commission)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-sm bg-emerald-500" />
          <div>
            <p className="text-xs text-slate-500">
              Business earnings
            </p>
            <p className="font-semibold text-slate-900">
              {formatMoney(financials.businessEarnings)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-sm bg-slate-200" />
          <div>
            <p className="text-xs text-slate-500">
              Gross transaction volume
            </p>
            <p className="font-semibold text-slate-900">
              {formatMoney(financials.gross)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
