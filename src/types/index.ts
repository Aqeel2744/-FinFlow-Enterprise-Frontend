export type Role =
  | 'PLATFORM_ADMIN'
  | 'ORG_OWNER'
  | 'OWNER'
  | 'FINANCE_MANAGER'
  | 'ACCOUNTANT'
  | 'EMPLOYEE'
  | 'AUDITOR';

export type InvoiceStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

export type PaymentMethod =
  | 'BANK_TRANSFER'
  | 'CASH'
  | 'CHEQUE'
  | 'CREDIT_CARD'
  | 'CARD'
  | 'OTHER';

export type ExpenseStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_CHANGES'
  | 'PAID'
  | 'REIMBURSED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isVerified: boolean;
  avatarUrl?: string;
  mfaEnabled?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone?: string;
  taxId?: string;
  role?: Role;
  status?: string;
}

export interface Customer {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  phone?: string;
  taxNumber?: string;
  billingAddress?: string;
  paymentTermsDays: number;
  isArchived: boolean;
  createdAt: string;
  _count?: { invoices: number };
}

export interface Vendor {
  id: string;
  organizationId: string;
  name: string;
  email?: string;
  phone?: string;
  taxNumber?: string;
  billingAddress?: string;
  category?: string;
  isArchived: boolean;
  createdAt: string;
  _count?: { expenses: number };
}

export interface InvoiceItem {
  id?: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
  taxPercent: number;
  discountPercent: number;
  totalCents: number;
}

export interface Invoice {
  id: string;
  organizationId: string;
  customerId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  currency: string;
  subtotalCents: number;
  taxCents: number;
  discountCents: number;
  totalCents: number;
  paidCents: number;
  balanceCents: number;
  issueDate: string;
  dueDate: string;
  notes?: string;
  terms?: string;
  version: number;
  customer?: Customer;
  items?: InvoiceItem[];
  payments?: Payment[];
}

export interface Payment {
  id: string;
  organizationId: string;
  invoiceId: string;
  customerId: string;
  amountCents: number;
  currency: string;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
  recordedByUser?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    totalCents: number;
    status: InvoiceStatus;
  };
  customer?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Expense {
  id: string;
  organizationId: string;
  submittedByUserId: string;
  vendorId?: string;
  category: string;
  department?: string;
  project?: string;
  amountCents: number;
  currency: string;
  expenseDate: string;
  description: string;
  receiptUrl?: string;
  status: ExpenseStatus;
  aiFlagged?: boolean;
  aiFlagReason?: string;
  aiSuggestedCategory?: string;
  createdAt: string;
  submittedByUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  vendor?: {
    id: string;
    name: string;
  };
  approvalActions?: Array<{
    id: string;
    action: string;
    comments?: string;
    createdAt: string;
    approverUser: { firstName: string; lastName: string };
  }>;
}

export interface DashboardSummary {
  invoicedRevenueCents: number;
  collectedCashCents: number;
  outstandingCents: number;
  overdueCents: number;
  totalExpensesCents: number;
  cashNetProfitCents: number;
  accrualNetProfitCents: number;
  totalInvoicesCount: number;
  paidInvoicesCount: number;
  draftInvoicesCount: number;
  totalPaymentsCount: number;
  totalExpensesCount: number;
}
