"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { formatCompactRupiah, formatRupiah } from "@/lib/format";
import type { YearlyRecapData } from "@/lib/types";

interface Props {
  data: YearlyRecapData;
}

export default function YearlyRecapTab({ data }: Props) {
  const chartData = data.months.map((m) => ({
    name: m.monthShort,
    Pemasukan: m.income,
    Pengeluaran: m.expense,
    Surplus: m.surplus,
  }));

  return (
    <div className="space-y-6">
      {/* Header Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Pemasukan {data.year}
          </p>
          <p className="mt-1.5 text-xl font-bold text-[#00695C]">
            {formatRupiah(data.totalIncome)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Pengeluaran {data.year}
          </p>
          <p className="mt-1.5 text-xl font-bold text-rose-600">
            {formatRupiah(data.totalExpense)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Akumulasi Surplus / Defisit
          </p>
          <p
            className={`mt-1.5 text-xl font-bold ${
              data.totalSurplus >= 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {formatRupiah(data.totalSurplus)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Rasio Pengeluaran Tahunan
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-800">
            {data.expenseRatioPercent.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* 12-Month Bar Chart */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800">
            Grafik Arus Kas 12 Bulan ({data.profileName} — {data.year})
          </h3>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748B" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                tickFormatter={(v) => formatCompactRupiah(Number(v))}
                width={80}
              />
              <Tooltip
                formatter={(v: number) => formatRupiah(v)}
                contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0" }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Pemasukan" fill="#00695C" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="#F43F5E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Per-Profile Yearly Comparison */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="bg-[#E0F2F1]/70 px-5 py-3.5 border-b border-[#00695C]/20">
          <h3 className="text-sm font-bold text-[#004D40]">
            Ringkasan Tahunan per Profil ({data.year})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#00695C] text-white text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Profil</th>
                <th className="px-5 py-3 text-right">Total Pemasukan</th>
                <th className="px-5 py-3 text-right">Total Pengeluaran</th>
                <th className="px-5 py-3 text-right">Surplus / Defisit</th>
                <th className="px-5 py-3 text-right">Rasio %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.profileBreakdowns.map((p) => (
                <tr key={p.profileId} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-800 flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: p.colorHex }}
                    />
                    {p.profileName}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-700">
                    {formatRupiah(p.totalIncome)}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-700">
                    {formatRupiah(p.totalExpense)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-semibold ${
                      p.totalSurplus >= 0 ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {formatRupiah(p.totalSurplus)}
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-slate-600">
                    {p.expenseRatioPercent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed 12-Month Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="bg-[#E0F2F1]/70 px-5 py-3.5 border-b border-[#00695C]/20">
          <h3 className="text-sm font-bold text-[#004D40]">
            Tabel Arus Kas 12 Bulan — {data.profileName} ({data.year})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#00695C] text-white text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Bulan</th>
                <th className="px-5 py-3 text-right">Pemasukan</th>
                <th className="px-5 py-3 text-right">Pengeluaran</th>
                <th className="px-5 py-3 text-right">Surplus / Defisit</th>
                <th className="px-5 py-3 text-right">Rasio %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.months.map((m) => (
                <tr key={m.month} className="hover:bg-slate-50">
                  <td className="px-5 py-2.5 font-medium text-slate-800">
                    {m.monthName}
                  </td>
                  <td className="px-5 py-2.5 text-right text-slate-700">
                    {formatRupiah(m.income)}
                  </td>
                  <td className="px-5 py-2.5 text-right text-slate-700">
                    {formatRupiah(m.expense)}
                  </td>
                  <td
                    className={`px-5 py-2.5 text-right font-semibold ${
                      m.surplus >= 0 ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {formatRupiah(m.surplus)}
                  </td>
                  <td className="px-5 py-2.5 text-right text-slate-600">
                    {m.expenseRatioPercent.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#E0F2F1] font-bold text-[#004D40] border-t-2 border-[#00695C]">
                <td className="px-5 py-3.5">TOTAL {data.year}</td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(data.totalIncome)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(data.totalExpense)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(data.totalSurplus)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {data.expenseRatioPercent.toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
