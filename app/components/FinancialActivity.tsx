
"use client";

import { useMemo, useState } from "react";
import {
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

import type {
  BusinessFilter,
  FinancialSection,
  PaymentStatus,
  Transaction,
  Payout,
} from "../../types/payment";

import {
  formatMoney,
  formatDate,
  formatDateTime,
} from "../../utils/paymentFormatters";

import BusinessTypeBadge from "./BusinessTypeBadge";
import TransactionStatus from "./TransactionStatus";
import PayoutStatusBadge from "./PayoutStatusBadge";

interface Props {
  transactions: Transaction[];
  payouts: Payout[];
}

export default function FinancialActivity({
  transactions,
  payouts,
}: Props) {
  const [activeTab, setActiveTab] = useState<BusinessFilter>("ALL");
  const [activeSection, setActiveSection] =
    useState<FinancialSection>("TRANSACTIONS");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | PaymentStatus
  >("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 6;

  const transactionCounts = {
    all: transactions.length,
    salon: transactions.filter(
      (item) => item.businessType === "SALON"
    ).length,
    supplier: transactions.filter(
      (item) => item.businessType === "SUPPLIER"
    ).length,
  };

  const filteredTransactions = useMemo(() => {
    const term = search.toLowerCase();

    return transactions.filter((transaction) => {
      const matchesType =
        activeTab === "ALL" ||
        transaction.businessType === activeTab;

      const matchesSearch =
        transaction.reference.toLowerCase().includes(term) ||
        transaction.customer.toLowerCase().includes(term) ||
        transaction.business.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" ||
        transaction.status === statusFilter;

      return matchesType && matchesSearch && matchesStatus;
    });
  }, [transactions, activeTab, search, statusFilter]);

  const filteredPayouts = useMemo(() => {
    const term = search.toLowerCase();

    return payouts.filter((payout) => {
      const matchesType =
        activeTab === "ALL" ||
        payout.businessType === activeTab;

      const matchesSearch =
        payout.reference.toLowerCase().includes(term) ||
        payout.business.toLowerCase().includes(term);

      return matchesType && matchesSearch;
    });
  }, [payouts, activeTab, search]);

  const activeRows =
    activeSection === "TRANSACTIONS"
      ? filteredTransactions
      : filteredPayouts;

  const totalPages = Math.max(
    1,
    Math.ceil(activeRows.length / pageSize)
  );

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const paginatedPayouts = filteredPayouts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const resetPage = () => setCurrentPage(1);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Financial activity
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review payments and business payouts
            </p>
          </div>

          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveSection("TRANSACTIONS");
                resetPage();
              }}
              className={`rounded-md px-4 py-2 text-xs font-medium transition ${
                activeSection === "TRANSACTIONS"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Transactions
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveSection("PAYOUTS");
                resetPage();
              }}
              className={`rounded-md px-4 py-2 text-xs font-medium transition ${
                activeSection === "PAYOUTS"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Payouts
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: "All",
                value: "ALL" as const,
                count: transactionCounts.all,
              },
              {
                label: "Salons",
                value: "SALON" as const,
                count: transactionCounts.salon,
              },
              {
                label: "Suppliers",
                value: "SUPPLIER" as const,
                count: transactionCounts.supplier,
              },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setActiveTab(item.value);
                  resetPage();
                }}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                  activeTab === item.value
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item.label}
                <span className="ml-2 opacity-70">
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                placeholder="Search reference or business..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-64"
              />
            </div>

            {activeSection === "TRANSACTIONS" && (
              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(
                    event.target.value as "ALL" | PaymentStatus
                  );
                  resetPage();
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
              >
                <option value="ALL">All statuses</option>
                <option value="SUCCESSFUL">Successful</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        {activeSection === "TRANSACTIONS" ? (
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4 font-medium">Reference</th>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Business</th>
                <th className="px-5 py-4 font-medium">Gross amount</th>
                <th className="px-5 py-4 font-medium">Commission</th>
                <th className="px-5 py-4 font-medium">Net earnings</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedTransactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-medium text-indigo-600">
                      {transaction.reference}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-800">
                      {transaction.customer}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {transaction.paymentMethod}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-800">
                      {transaction.business}
                    </p>
                    <div className="mt-1">
                      <BusinessTypeBadge
                        type={transaction.businessType}
                      />
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-slate-900">
                    {formatMoney(transaction.grossAmount, transaction.currency)}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-indigo-700">
                    {formatMoney(transaction.commission, transaction.currency)}
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-emerald-700">
                    {formatMoney(transaction.netAmount, transaction.currency)}
                  </td>

                  <td className="px-5 py-4">
                    <TransactionStatus status={transaction.status} />
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-500">
                    {formatDateTime(transaction.date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4 font-medium">Payout reference</th>
                <th className="px-5 py-4 font-medium">Business</th>
                <th className="px-5 py-4 font-medium">Type</th>
                <th className="px-5 py-4 font-medium">Account</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedPayouts.map((payout) => (
                <tr
                  key={payout.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4 font-mono text-xs font-medium text-indigo-600">
                    {payout.reference}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-slate-800">
                    {payout.business}
                  </td>

                  <td className="px-5 py-4">
                    <BusinessTypeBadge type={payout.businessType} />
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-500">
                    {payout.account}
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-slate-900">
                    {formatMoney(payout.amount)}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-500">
                    {formatDate(payout.date)}
                  </td>

                  <td className="px-5 py-4">
                    <PayoutStatusBadge status={payout.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeRows.length === 0 && (
          <div className="py-16 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <MagnifyingGlassIcon className="h-6 w-6 text-slate-400" />
            </div>

            <p className="text-sm font-medium text-slate-700">
              No records found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Try changing your filters or search terms.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500">
          Showing{" "}
          {activeRows.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}
          {" "}to{" "}
          {Math.min(currentPage * pageSize, activeRows.length)}
          {" "}of {activeRows.length} records
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() =>
              setCurrentPage((page) => Math.max(1, page - 1))
            }
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>

          <span className="px-2 text-xs font-medium text-slate-600">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() =>
              setCurrentPage((page) =>
                Math.min(totalPages, page + 1)
              )
            }
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
