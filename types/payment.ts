
export type BusinessType = "SALON" | "SUPPLIER";

export type PaymentStatus =
  | "SUCCESSFUL"
  | "PENDING"
  | "FAILED"
  | "REFUNDED";

export type PayoutStatus =
  | "PAID"
  | "PENDING"
  | "PROCESSING"
  | "FAILED";

export type BusinessFilter = "ALL" | BusinessType;

export type FinancialSection = "TRANSACTIONS" | "PAYOUTS";

export type FinancialPeriod = "ALL" | "TODAY" | "7D" | "30D";

export interface Transaction {
  id: string;
  reference: string;
  customer: string;
  business: string;
  businessType: BusinessType;
  grossAmount: number;
  commission: number | null;
  netAmount: number | null;
  currency?: string;
  date: string;
  status: PaymentStatus;
  paymentMethod: string;
}

export interface Payout {
  id: string;
  reference: string;
  business: string;
  businessType: BusinessType;
  amount: number;
  date: string;
  status: PayoutStatus;
  account: string;
}

export interface FinancialSummary {
  gross: number;
  commission: number;
  businessEarnings: number;
  paidOut: number;
  pendingPayout: number;
}

export interface BusinessBreakdownData extends FinancialSummary {
  type: BusinessType;
  transactions: number;
}
