
import Link from "next/link";
import {
  CurrencyPoundIcon,
  ArrowUpRightIcon,
} from "@heroicons/react/24/outline";

export default function CommissionInformation() {
  return (
    <section className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-3 text-indigo-600 shadow-sm">
            <CurrencyPoundIcon className="h-6 w-6" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Commission configuration
            </h3>

            <p className="mt-1 max-w-xl text-sm text-slate-600">
              Configure separate commission rates for salon services and
              supplier orders. Commission rates shown in this demo are
              illustrative.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/settings"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          Commission settings
          <ArrowUpRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
