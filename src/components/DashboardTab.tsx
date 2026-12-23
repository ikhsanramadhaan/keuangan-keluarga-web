"use client";

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Percent,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  formatCompactRupiah,
  formatRupiah,
  getProgressBarClass,
  getStatusBadgeClass,
} from "@/lib/format";
import type { DashboardData } from "@/lib/types";

interface Props {
  data: DashboardData;
  onQuickAdd: () => void;
  onGoRecap: () => void;
  onGoMaster: () => void;
}

const PIE_COLORS = [
  "#00695C",
  "#00897B",
  "#26A69A",
  "#4DB6AC",
  "#80CBC4",
  "#004D40",
  "#0F766E",
  "#14B8A6",
  "#64748B",
  "#94A3B8",
];

export default function DashboardTab({
  data,
  onQuickAdd,
  onGoRecap,
  onGoMaster,
}: Props) {
  const { kpi, incomeSources, expenseCategories } = data;
  const isSurplus = kpi.balance >= 0;

  const totalIncomeTarget = incomeSources.reduce((a, b) => a + b.target, 0);
  const totalIncomeActual = incomeSources.reduce((a, b) => a + b.actual, 0);
  const totalExpenseBudget = expenseCategories.reduce((a, b) => a + b.budget, 0);
  const totalExpenseActual = expenseCategories.reduce((a, b) => a + b.actual, 0);
  const totalExpenseRemaining = totalExpenseBudget - totalExpenseActual;
  const totalExpensePct =
    totalExpenseBudget > 0 ? (totalExpenseActual / totalExpenseBudget) * 100 : 0;

  const chartData = expenseCategories.slice(0, 8).map((c) => ({
    name:
      c.categoryName.length > 14
        ? `${c.categoryName.slice(0, 14)}…`
        : c.categoryName,
    Anggaran: c.budget,
    Aktual: c.actual,
  }));

  const pieData = expenseCategories
    .filter((c) => c.actual > 0)
    .slice(0, 8)
    .map((c) => ({
      name: c.categoryName,
      value: c.actual,
    }));

  return (
    <div className="space-y-6">
      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 border border-slate-200/80 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Dashboard Budgeting Bulanan —{" "}
            <span className="text-[#00695C]">{data.periodLabel}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Menampilkan data profil:{" "}
            <span className="font-semibold text-slate-700">{data.profileName}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onQuickAdd}
            className="rounded-xl bg-[#00695C] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#004D40] transition"
          >
            + Input Transaksi
          </button>
          <button
            onClick={onGoRecap}
            className="rounded-xl bg-[#E0F2F1] px-4 py-2 text-sm font-semibold text-[#004D40] hover:bg-[#B2DFDB] transition"
          >
            Rekap Tahunan
          </button>
          <button
            onClick={onGoMaster}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Master Anggaran
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Pemasukan */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#00695C]" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Pemasukan
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatRupiah(kpi.totalIncomeActual)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Target:{" "}
                <span className="font-semibold text-slate-700">
                  {formatRupiah(kpi.totalIncomeTarget)}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-[#E0F2F1] p-2.5 text-[#00695C]">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Total Pengeluaran */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Pengeluaran
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatRupiah(kpi.totalExpenseActual)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Anggaran:{" "}
                <span className="font-semibold text-slate-700">
                  {formatRupiah(kpi.totalExpenseBudget)}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Sisa Saldo */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div
            className={`absolute top-0 left-0 right-0 h-1 ${
              isSurplus ? "bg-emerald-500" : "bg-red-500"
            }`}
          />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sisa Saldo
              </p>
              <p
                className={`mt-2 text-2xl font-bold ${
                  isSurplus ? "text-[#00695C]" : "text-red-600"
                }`}
              >
                {formatRupiah(kpi.balance)}
              </p>
              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isSurplus
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-red-50 text-red-700 ring-1 ring-red-200"
                }`}
              >
                {isSurplus ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <XCircle className="h-3 w-3" />
                )}
                {kpi.balanceStatus}
              </span>
            </div>
            <div className="rounded-xl bg-[#E0F2F1] p-2.5 text-[#00695C]">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Rasio Pengeluaran */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div
            className={`absolute top-0 left-0 right-0 h-1 ${getProgressBarClass(
              kpi.expenseRatioPercent
            )}`}
          />
          <div className="flex items-start justify-between">
            <div className="w-full pr-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Rasio Pengeluaran
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {kpi.expenseRatioPercent.toFixed(1)}%
              </p>
              <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getProgressBarClass(
                    kpi.expenseRatioPercent
                  )}`}
                  style={{
                    width: `${Math.min(kpi.expenseRatioPercent, 100)}%`,
                  }}
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Status:{" "}
                <span className="font-semibold text-slate-700">
                  {kpi.footerStatus}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700 shrink-0">
              <Percent className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">
            Perbandingan Anggaran vs Aktual Pengeluaran
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 5, right: 10, left: 0, bottom: 18 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  tickFormatter={(v) => formatCompactRupiah(Number(v))}
                  width={75}
                />
                <Tooltip
                  formatter={(value: number) => formatRupiah(value)}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E2E8F0",
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                <Bar dataKey="Anggaran" fill="#B2DFDB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Aktual" fill="#00695C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">
            Komposisi Pengeluaran Aktual
          </h3>
          <div className="h-64">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {pieData.map((_, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatRupiah(val)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Belum ada pengeluaran pada periode ini.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table 1: Sumber Pemasukan */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between bg-[#E0F2F1]/70 px-5 py-3.5 border-b border-[#00695C]/20">
          <h3 className="text-sm font-bold text-[#004D40]">
            1. Sumber Pemasukan ({data.profileName})
          </h3>
          <span className="text-xs font-medium text-[#00695C]">
            {incomeSources.length} sumber terdaftar
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#00695C] text-white text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Sumber Pemasukan</th>
                <th className="px-5 py-3 text-left font-semibold">Profil</th>
                <th className="px-5 py-3 text-right font-semibold">Target</th>
                <th className="px-5 py-3 text-right font-semibold">Aktual</th>
                <th className="px-5 py-3 text-right font-semibold">Selisih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {incomeSources.map((row, i) => (
                <tr
                  key={`${row.categoryName}-${i}`}
                  className="hover:bg-slate-50/80 transition"
                >
                  <td className="px-5 py-3 font-medium text-slate-800">
                    {row.categoryName}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">
                    {row.profileName}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600">
                    {formatRupiah(row.target)}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-slate-900">
                    {formatRupiah(row.actual)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-semibold ${
                      row.difference >= 0 ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {row.difference > 0 ? "+" : ""}
                    {formatRupiah(row.difference)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#E0F2F1] font-bold text-[#004D40] border-t-2 border-[#00695C]">
                <td className="px-5 py-3.5" colSpan={2}>
                  TOTAL PEMASUKAN
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(totalIncomeTarget)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(totalIncomeActual)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(totalIncomeActual - totalIncomeTarget)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Table 2: Kategori Pengeluaran */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#E0F2F1]/70 px-5 py-3.5 border-b border-[#00695C]/20">
          <h3 className="text-sm font-bold text-[#004D40]">
            2. Kategori Pengeluaran ({data.profileName})
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 ring-1 ring-emerald-200">
              Aman (&lt;80%)
            </span>
            <span className="rounded-full bg-amber-50 text-amber-700 px-2.5 py-0.5 ring-1 ring-amber-200">
              Mendekati Batas (80–99%)
            </span>
            <span className="rounded-full bg-red-50 text-red-700 px-2.5 py-0.5 ring-1 ring-red-200">
              Over Budget (&ge;100%)
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#00695C] text-white text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left font-semibold">Kategori Pengeluaran</th>
                <th className="px-5 py-3 text-left font-semibold">Profil</th>
                <th className="px-5 py-3 text-right font-semibold">Anggaran</th>
                <th className="px-5 py-3 text-right font-semibold">Aktual</th>
                <th className="px-5 py-3 text-right font-semibold">Sisa</th>
                <th className="px-5 py-3 text-right font-semibold">% Terpakai</th>
                <th className="px-5 py-3 text-center font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenseCategories.map((row, i) => (
                <tr
                  key={`${row.categoryName}-${i}`}
                  className="hover:bg-slate-50/80 transition"
                >
                  <td className="px-5 py-3 font-medium text-slate-800">
                    {row.categoryName}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">
                    {row.profileName}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600">
                    {formatRupiah(row.budget)}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-slate-900">
                    {formatRupiah(row.actual)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-medium ${
                      row.remaining >= 0 ? "text-slate-700" : "text-red-600"
                    }`}
                  >
                    {formatRupiah(row.remaining)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="hidden sm:block h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${getProgressBarClass(
                            row.usedPercent
                          )}`}
                          style={{ width: `${Math.min(row.usedPercent, 100)}%` }}
                        />
                      </div>
                      <span className="font-semibold text-slate-700 w-12 text-right">
                        {row.usedPercent.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${getStatusBadgeClass(
                        row.status
                      )}`}
                    >
                      {row.status === "Over Budget" ? (
                        <XCircle className="h-3 w-3" />
                      ) : row.status === "Mendekati Batas" ? (
                        <AlertTriangle className="h-3 w-3" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#E0F2F1] font-bold text-[#004D40] border-t-2 border-[#00695C]">
                <td className="px-5 py-3.5" colSpan={2}>
                  TOTAL PENGELUARAN
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(totalExpenseBudget)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(totalExpenseActual)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(totalExpenseRemaining)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {totalExpensePct.toFixed(1)}%
                </td>
                <td className="px-5 py-3.5 text-center">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold ${getStatusBadgeClass(
                      kpi.footerStatus
                    )}`}
                  >
                    {kpi.footerStatus}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
