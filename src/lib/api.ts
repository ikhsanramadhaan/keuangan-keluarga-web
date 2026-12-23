import type {
  ApiResponse,
  BudgetCategory,
  DashboardData,
  MasterBudgetData,
  Profile,
  Transaction,
  TransactionType,
  YearlyRecapData,
} from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8080";

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL ||
  `${API_BASE_URL.replace(/^http/, "ws")}/ws/sync`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const json = await res.json();
      if (json?.message) errMsg = json.message;
    } catch {
      // ignore json parse error
    }
    throw new Error(errMsg);
  }

  const body = (await res.json()) as ApiResponse<T>;
  return body.data;
}

export const api = {
  // Dashboard & Recap
  getDashboard: (year: number, month: number, profileId = "ALL") =>
    request<DashboardData>(
      `/api/dashboard?year=${year}&month=${month}&profileId=${encodeURIComponent(profileId)}`
    ),

  getYearlyRecap: (year: number, profileId = "ALL") =>
    request<YearlyRecapData>(
      `/api/recap/yearly?year=${year}&profileId=${encodeURIComponent(profileId)}`
    ),

  // Profiles
  listProfiles: () => request<Profile[]>("/api/profiles"),
  createProfile: (payload: { name: string; roleLabel: string; colorHex: string }) =>
    request<Profile>("/api/profiles", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProfile: (
    id: string,
    payload: { name?: string; roleLabel?: string; colorHex?: string; isActive?: boolean }
  ) =>
    request<Profile>(`/api/profiles/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProfile: (id: string) =>
    request<{ id: string }>(`/api/profiles/${id}`, { method: "DELETE" }),

  // Master Budget & Categories
  getMasterBudget: () => request<MasterBudgetData>("/api/master-budget"),
  listCategories: (params?: { profileId?: string; type?: TransactionType }) => {
    const q = new URLSearchParams();
    if (params?.profileId) q.set("profileId", params.profileId);
    if (params?.type) q.set("type", params.type);
    const qs = q.toString();
    return request<BudgetCategory[]>(`/api/budget-categories${qs ? `?${qs}` : ""}`);
  },
  createCategory: (payload: {
    profileId: string;
    type: TransactionType;
    name: string;
    budgetAmount: number;
    sortOrder?: number;
  }) =>
    request<BudgetCategory>("/api/budget-categories", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateCategory: (
    id: string,
    payload: { name?: string; budgetAmount?: number; sortOrder?: number; isActive?: boolean }
  ) =>
    request<BudgetCategory>(`/api/budget-categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteCategory: (id: string) =>
    request<{ id: string }>(`/api/budget-categories/${id}`, { method: "DELETE" }),

  // Transactions
  listTransactions: (params?: {
    year?: number;
    month?: number;
    profileId?: string;
    type?: string;
    category?: string;
    search?: string;
  }) => {
    const q = new URLSearchParams();
    if (params?.year) q.set("year", String(params.year));
    if (params?.month) q.set("month", String(params.month));
    if (params?.profileId && params.profileId !== "ALL") q.set("profileId", params.profileId);
    if (params?.type && params.type !== "ALL") q.set("type", params.type);
    if (params?.category && params.category !== "ALL") q.set("category", params.category);
    if (params?.search?.trim()) q.set("search", params.search.trim());
    const qs = q.toString();
    return request<Transaction[]>(`/api/transactions${qs ? `?${qs}` : ""}`);
  },
  createTransaction: (payload: {
    date: string;
    profileId: string;
    categoryId?: string | null;
    categoryName?: string | null;
    type: TransactionType;
    description: string;
    paymentMethod: string;
    amount: number;
    notes?: string | null;
  }) =>
    request<Transaction>("/api/transactions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTransaction: (
    id: string,
    payload: {
      date?: string;
      profileId?: string;
      categoryId?: string | null;
      categoryName?: string | null;
      type?: TransactionType;
      description?: string;
      paymentMethod?: string;
      amount?: number;
      notes?: string | null;
    }
  ) =>
    request<Transaction>(`/api/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteTransaction: (id: string) =>
    request<{ id: string }>(`/api/transactions/${id}`, { method: "DELETE" }),

  // Excel Download URL
  excelReportUrl: (year: number, month: number) =>
    `${API_BASE_URL}/api/reports/excel?year=${year}&month=${month}`,
};
