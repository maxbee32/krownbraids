
import Link from "next/link";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";

interface Props {
  onExport: () => void;
}

export default function PaymentHeader({ onExport }: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-600">
          <Link href="/dashboard">Dashboard</Link>
          <span className="text-slate-300">/</span>
          <span>Finance</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Payments & Finance
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor platform revenue, business earnings, commissions and payouts.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          Demo data
        </span>

        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
        >
          <ArrowDownTrayIcon className="h-4 w-4" />
          Export transactions
        </button>
      </div>
    </div>
  );
}
