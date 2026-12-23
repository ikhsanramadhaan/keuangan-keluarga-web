export type TransactionType = "INCOME" | "EXPENSE";

export interface ApiResponse<T> {
  success: boolean;
  message?: string | null;
  data: T;
}

export interface Profile {
  id: string;
  name: string;
  roleLabel: string;
  colorHex: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategory {
  id: string;
  profileId: string;
  profileName: string;
  type: TransactionType;
  name: string;
  budgetAmount: number;
  sortOrder: number;
  isActive: boolean;
}

export interface Transaction {
  id: string;
  date: string;
  periodYear: number;
  periodMonth: number;
  periodLabel: string;
  profileId: string;
  profileName: string;
  categoryId?: string | null;
  categoryName: string;
  type: TransactionType;
  description: string;
  paymentMethod: string;
  amount: number;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeLine {
  categoryId?: string | null;
  categoryName: string;
  profileId?: string | null;
  profileName: string;
  target: number;
  actual: number;
  difference: number;
}

export interface ExpenseLine {
  categoryId?: string | null;
  categoryName: string;
  profileId?: string | null;
  profileName: string;
  budget: number;
  actual: number;
  remaining: number;
  usedPercent: number;
  status: "Aman" | "Mendekati Batas" | "Over Budget" | string;
}

export interface DashboardKpi {
  totalIncomeActual: number;
  totalIncomeTarget: number;
  totalExpenseActual: number;
  totalExpenseBudget: number;
  balance: number;
  balanceStatus: string;
  expenseRatioPercent: number;
  footerStatus: string;
}

export interface DashboardData {
  year: number;
  month: number;
  periodLabel: string;
  profileId: string;
  profileName: string;
  kpi: DashboardKpi;
  incomeSources: IncomeLine[];
  expenseCategories: ExpenseLine[];
  updatedAt: string;
}

export interface ProfileBudgetSummary {
  profileId: string;
  profileName: string;
  roleLabel: string;
  colorHex: string;
  totalIncomeTarget: number;
  totalExpenseBudget: number;
  estimatedSurplus: number;
  expenseRatioPercent: number;
  incomeCategories: BudgetCategory[];
  expenseCategories: BudgetCategory[];
}

export interface MasterBudgetData {
  profiles: ProfileBudgetSummary[];
  combinedIncomeTarget: number;
  combinedExpenseBudget: number;
  combinedEstimatedSurplus: number;
  combinedExpenseRatioPercent: number;
}

export interface MonthlyCashFlow {
  month: number;
  monthName: string;
  monthShort: string;
  income: number;
  expense: number;
  surplus: number;
  expenseRatioPercent: number;
}

export interface ProfileYearlyBreakdown {
  profileId: string;
  profileName: string;
  colorHex: string;
  months: MonthlyCashFlow[];
  totalIncome: number;
  totalExpense: number;
  totalSurplus: number;
  expenseRatioPercent: number;
}

export interface YearlyRecapData {
  year: number;
  profileId: string;
  profileName: string;
  months: MonthlyCashFlow[];
  totalIncome: number;
  totalExpense: number;
  totalSurplus: number;
  expenseRatioPercent: number;
  profileBreakdowns: ProfileYearlyBreakdown[];
}

export interface SyncEvent {
  entity: "PROFILE" | "BUDGET_CATEGORY" | "TRANSACTION" | "SYSTEM";
  action: string;
  entityId?: string | null;
  timestamp: string;
}
