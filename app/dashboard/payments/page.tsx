
"use client";

import { useMemo, useState } from "react";

import DashboardLayout from "../../components/DashboardLayout";

import {
  BanknotesIcon,
  CurrencyPoundIcon,
  WalletIcon,
  ClockIcon,
  BuildingStorefrontIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";

import type {
  FinancialPeriod,
  FinancialSummary,
  BusinessType,
  Transaction,
} from "../../../types/payment";

import {
  MOCK_TRANSACTIONS,
  MOCK_PAYOUTS,
} from "../../../data/mockPayments";

import PaymentHeader from "../../components/PaymentHeader";
import FinancialPeriodFilter from "../../components/FinancialPeriodFilter";
import PaymentSummaryCard from "../../components/PaymentSummaryCards";
import BusinessBreakdown from "../../components/BusinessBreakdown";
import RevenueDistribution from "../../components/RevenueDistribution";
import FinancialActivity from "../../components/FinancialActivity";
import CommissionInformation from "../../components/CommissionInformation";

export default function PaymentsPage() {
  const [period, setPeriod] = useState<FinancialPeriod>("ALL");

  const filteredByPeriod = useMemo(() => {
    const now = new Date();

    return MOCK_TRANSACTIONS.filter((transaction) => {
      if (period === "ALL") return true;

      const transactionDate = new Date(transaction.date);

      if (period === "TODAY") {
        return (
          transactionDate.toDateString() === now.toDateString()
        );
      }

      const cutoff = new Date();

      if (period === "7D") {
        cutoff.setDate(now.getDate() - 7);
      }

      if (period === "30D") {
        cutoff.setDate(now.getDate() - 30);
      }

      return transactionDate >= cutoff;
    });
  }, [period]);

  const successfulTransactions = filteredByPeriod.filter(
    (transaction) => transaction.status === "SUCCESSFUL"
  );

  const calculateSummary = (
    type?: BusinessType
  ): FinancialSummary => {
    const filtered = successfulTransactions.filter(
      (transaction) =>
        !type || transaction.businessType === type
    );

    const gross = filtered.reduce(
      (sum, item) => sum + item.grossAmount,
      0
    );

    const commission = filtered.reduce(
      (sum, item) => sum + item.commission,
      0
    );

    const businessEarnings = filtered.reduce(
      (sum, item) => sum + item.netAmount,
      0
    );

    const relevantPayouts = MOCK_PAYOUTS.filter(
      (payout) => !type || payout.businessType === type
    );

    const paidOut = relevantPayouts
      .filter((payout) => payout.status === "PAID")
      .reduce((sum, item) => sum + item.amount, 0);

    const pendingPayout = relevantPayouts
      .filter(
        (payout) =>
          payout.status === "PENDING" ||
          payout.status === "PROCESSING"
      )
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      gross,
      commission,
      businessEarnings,
      paidOut,
      pendingPayout,
    };
  };

  const overall = calculateSummary();
  const salon = calculateSummary("SALON");
  const supplier = calculateSummary("SUPPLIER");

  const salonTransactions = successfulTransactions.filter(
    (item) => item.businessType === "SALON"
  ).length;

  const supplierTransactions = successfulTransactions.filter(
    (item) => item.businessType === "SUPPLIER"
  ).length;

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

          <FinancialPeriodFilter
            period={period}
            onChange={setPeriod}
          />

          <section>
            <div className="mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Platform financial summary
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Financial figures from successful demo transactions
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <PaymentSummaryCard
                title="Gross transaction volume"
                amount={overall.gross}
                description="Successful customer payments"
                icon={BanknotesIcon}
                iconStyle="bg-indigo-50 text-indigo-600"
              />

              <PaymentSummaryCard
                title="Platform commission"
                amount={overall.commission}
                description="Commission earned by Krownbraids"
                icon={CurrencyPoundIcon}
                iconStyle="bg-violet-50 text-violet-600"
              />

              <PaymentSummaryCard
                title="Business earnings"
                amount={overall.businessEarnings}
                description="Net earnings attributable to businesses"
                icon={WalletIcon}
                iconStyle="bg-emerald-50 text-emerald-600"
              />

              <PaymentSummaryCard
                title="Pending payouts"
                amount={overall.pendingPayout}
                description="Payouts awaiting completion"
                icon={ClockIcon}
                iconStyle="bg-amber-50 text-amber-600"
              />
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Business financial breakdown
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Compare the financial performance of salons and suppliers
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <BusinessBreakdown
                title="Salon payments"
                type="SALON"
                icon={BuildingStorefrontIcon}
                financials={salon}
                transactions={salonTransactions}
              />

              <BusinessBreakdown
                title="Supplier payments"
                type="SUPPLIER"
                icon={TruckIcon}
                financials={supplier}
                transactions={supplierTransactions}
              />
            </div>
          </section>

          <RevenueDistribution financials={overall} />

          <FinancialActivity
            transactions={filteredByPeriod}
            payouts={MOCK_PAYOUTS}
          />

          <CommissionInformation />

          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row">
            <p>Krownbraids Platform Administration</p>
            <p>Payments & Finance · Demo environment</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
