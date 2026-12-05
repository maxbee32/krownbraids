
"use client";

import { useEffect, useMemo, useState } from "react";

import DashboardLayout from "../../components/DashboardLayout";

import {
  BanknotesIcon,
  CurrencyPoundIcon,
  WalletIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

import type {
  FinancialPeriod,
  Transaction,
} from "../../../types/payment";


import PaymentHeader from "../../components/PaymentHeader";
import FinancialPeriodFilter from "../../components/FinancialPeriodFilter";
import PaymentSummaryCard from "../../components/PaymentSummaryCards";
import FinancialActivity from "../../components/FinancialActivity";

type FinanceRow = {
  id: string; kind: string; orderNumber: string | null; status: string; currency: string;
  gross: number; commission: number | null; allocatedToSupplier: number | null;
  createdAt: string; paidAt: string | null; refundedAt: string | null;
};
type FinanceReport = {
  transactions: FinanceRow[];
  totalPages: number;
  totalElements: number;
  paid: { gross: number | null; commission: number | null; allocatedToSupplier: number | null; count: number };
  pending: { gross: number | null; commission: number | null; allocatedToSupplier: number | null; count: number };
};

export default function PaymentsPage() {
  const [period, setPeriod] = useState<FinancialPeriod>("ALL");

  const [page, setPage] = useState(0);
  const dates = useMemo(() => {
    if (period === "ALL") return "";
    const start = new Date();
    start.setDate(start.getDate() - (period === "7D" ? 6 : period === "30D" ? 29 : 0));
    return `&from=${start.toISOString().slice(0, 10)}`;
  }, [period]);
  const [currency, setCurrency] = useState("GBP");
  const [kind, setKind] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const requestKey = `/api/auth/finance?currency=${currency}&kind=${kind}&status=${status}&page=${page}${dates}`;
  const [loaded, setLoaded] = useState<{ key: string; report?: FinanceReport; error?: string }>();
  const report = loaded?.key === requestKey ? loaded.report : undefined;
  const error = loaded?.key === requestKey ? loaded.error : undefined;

  useEffect(() => {
    const abort = new AbortController();
    const token = localStorage.getItem("adminToken");
    const load = async () => {
      try {
        if (!token) throw new Error("Sign in to view financial records.");
        const response = await fetch(requestKey, { headers: { Authorization: `Bearer ${token}` }, signal: abort.signal });
        if (!response.ok) throw new Error(response.status === 401 || response.status === 403
          ? "You are not authorized to view these records." : "Could not load financial records.");
        const report: FinanceReport = await response.json();
        if (!abort.signal.aborted) setLoaded({ key: requestKey, report });
      } catch (error) {
        if (!abort.signal.aborted) setLoaded({ key: requestKey, error: error instanceof Error ? error.message : "Request failed." });
      }
    };
    void load();
    return () => abort.abort();
  }, [requestKey]);

  const filteredByPeriod: Transaction[] = (report?.transactions ?? []).map(row => ({
    id: String(row.id), reference: row.orderNumber ?? row.id, customer: "Unavailable",
    business: row.kind.replaceAll("_", " "),
    businessType: row.kind === "MARKETPLACE" || row.kind === "SUPPLIER_SUBSCRIPTION" ? "SUPPLIER" : "SALON",
    currency: row.currency, grossAmount: row.gross,
    commission: row.commission, netAmount: row.allocatedToSupplier, date: row.createdAt,
    status: row.status === "REFUNDED" ? "REFUNDED" : ["CANCELLED", "FAILED", "EXPIRED"].includes(row.status) ? "FAILED"
      : row.status === "SUCCESS" ? "SUCCESSFUL" : "PENDING",
    paymentMethod: "Unavailable",
  }));
  const handleExport = () => {
    const headers = [
      "Reference",
      "Customer",
      "Business",
      "Business Type",
      "Gross Amount",
      "Commission",
      "Business Earnings",
      "Date",
      "Status",
      "Payment Method",
    ];

    const rows = filteredByPeriod.map((item: Transaction) => [
      item.reference,
      item.customer,
      item.business,
      item.businessType,
      item.grossAmount,
      item.commission,
      item.netAmount,
      item.date,
      item.status,
      item.paymentMethod,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "krownbraids-transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
          <PaymentHeader onExport={handleExport} />

          <div className="flex flex-wrap gap-4 text-sm">
            <label>Currency <select value={currency} onChange={event => { setCurrency(event.target.value); setPage(0); }}>
              {["GBP", "USD", "EUR"].map(value => <option key={value}>{value}</option>)}
            </select></label>
            <label>Type <select value={kind} onChange={event => { setKind(event.target.value); setPage(0); }}>
              {["ALL", "APPOINTMENT", "MARKETPLACE", "SALON_SUBSCRIPTION", "SUPPLIER_SUBSCRIPTION", "TRY_ON"]
                .map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
            </select></label>
            <label>Status <select value={status} onChange={event => { setStatus(event.target.value); setPage(0); }}>
              {["ALL", "SUCCESS", "PENDING", "FAILED", "REFUNDED", "CANCELLED", "EXPIRED"]
                .map(value => <option key={value}>{value}</option>)}
            </select></label>
          </div>
          <FinancialPeriodFilter
            period={period}
            onChange={(value) => { setPeriod(value); setPage(0); }}
          />

          <p role="status">{error ?? (!report ? "Loading financial records?" : report.totalElements === 0 ? "No records for this period." : "")}</p>
          {report && <section>
            <div className="mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Platform financial summary
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Payment records for the selected currency and filters
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <PaymentSummaryCard
                title="Gross transaction volume"
                amount={report?.paid.gross ?? null}
                currency={currency}
                description="Successful payments"
                icon={BanknotesIcon}
                iconStyle="bg-indigo-50 text-indigo-600"
              />

              <PaymentSummaryCard
                title="Platform commission"
                amount={report?.paid.commission ?? null}
                currency={currency}
                description="Commission earned by Krownbraids"
                icon={CurrencyPoundIcon}
                iconStyle="bg-violet-50 text-violet-600"
              />

              <PaymentSummaryCard
                title="Recorded business allocations"
                amount={report?.paid.allocatedToSupplier ?? null}
                currency={currency}
                description="Net earnings attributable to businesses"
                icon={WalletIcon}
                iconStyle="bg-emerald-50 text-emerald-600"
              />

              <PaymentSummaryCard
                title="Pending order payments"
                amount={report?.pending.gross ?? null}
                currency={currency}
                description="Orders awaiting payment"
                icon={ClockIcon}
                iconStyle="bg-amber-50 text-amber-600"
              />
            </div>
          </section>}

          <p className="text-sm text-slate-500">
            Bank settlement and refund amounts are unavailable. Commission and allocation totals include recorded amounts only.
          </p>
          <FinancialActivity
            transactions={filteredByPeriod}
            payouts={[]}
          />

          <div className="flex items-center justify-end gap-3 text-sm">
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page + 1} of {Math.max(1, report?.totalPages ?? 1)}</span>
            <button type="button" disabled={page + 1 >= (report?.totalPages ?? 0)} onClick={() => setPage(page + 1)}>Next</button>
          </div>


          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row">
            <p>Krownbraids Platform Administration</p>
            <p>Payments & Finance · Demo environment</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
