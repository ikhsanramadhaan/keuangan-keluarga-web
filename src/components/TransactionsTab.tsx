"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Filter } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { BudgetCategory, Profile, Transaction } from "@/lib/types";

interface Props {
  transactions: Transaction[];
  profiles: Profile[];
  categories: BudgetCategory[];
  selectedMonth: number | null;
  selectedProfileId: string;
  onMonthChange: (m: number | null) => void;
  onProfileChange: (p: string) => void;
  onAdd: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => Promise<void>;
}

const MONTH_OPTIONS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export default function TransactionsTab({
  transactions,
  profiles,
  categories,
  selectedMonth,
  selectedProfileId,
  onMonthChange,
  onProfileChange,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const uniqueCategoryNames = useMemo(() => {
    const names = new Set<string>();
    categories.forEach((c) => names.add(c.name));
    transactions.forEach((t) => names.add(t.categoryName));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [categories, transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (typeFilter !== "ALL" && t.type !== typeFilter) return false;
      if (categoryFilter !== "ALL" && t.categoryName !== categoryFilter) return false;
      if (q) {
        const hit =
          t.description.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q) ||
          (t.notes || "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, search]);

  const totalIncome = filtered
    .filter((t) => t.type === "INCOME")
    .reduce((a, b) => a + b.amount, 0);
  const totalExpense = filtered
    .filter((t) => t.type === "EXPENSE")
    .reduce((a, b) => a + b.amount, 0);

  async function handleDelete(tx: Transaction) {
    if (!confirm(`Hapus transaksi "${tx.description}" (${formatRupiah(tx.amount)})?`)) return;
    setDeletingId(tx.id);
    try {
      await onDelete(tx);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Filter Card */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Filter className="h-4 w-4 text-[#00695C]" />
            Filter Riwayat Transaksi
          </div>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00695C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#004D40] transition shadow-sm"
          >
            <Plus className="h-4 w-4" /> Input Transaksi
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari deskripsi, kategori, atau catatan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none"
            />
          </div>

          <select
            value={selectedMonth ?? "ALL"}
            onChange={(e) =>
              onMonthChange(e.target.value === "ALL" ? null : Number(e.target.value))
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#00695C] outline-none"
          >
            <option value="ALL">Semua Bulan</option>
            {MONTH_OPTIONS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={selectedProfileId}
            onChange={(e) => onProfileChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#00695C] outline-none"
          >
            <option value="ALL">Gabungan (Semua)</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#00695C] outline-none"
          >
            <option value="ALL">Semua Tipe</option>
            <option value="INCOME">Pemasukan</option>
            <option value="EXPENSE">Pengeluaran</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Kategori:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs focus:border-[#00695C] outline-none"
            >
              <option value="ALL">Semua Kategori</option>
              {uniqueCategoryNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="text-slate-500">{filtered.length} transaksi</span>
            <span className="text-emerald-700">
              Masuk: {formatRupiah(totalIncome)}
            </span>
            <span className="text-rose-600">
              Keluar: {formatRupiah(totalExpense)}
            </span>
          </div>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#00695C] text-white text-xs uppercase tracking-wider">
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-left">Pemilik</th>
                <th className="px-4 py-3 text-center">Tipe</th>
                <th className="px-4 py-3 text-left">Kategori</th>
                <th className="px-4 py-3 text-left">Deskripsi & Catatan</th>
                <th className="px-4 py-3 text-left">Metode</th>
                <th className="px-4 py-3 text-right">Jumlah</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-slate-400">
                    Tidak ada transaksi yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                      <div className="font-medium">{tx.date}</div>
                      <div className="text-[11px] text-slate-400">{tx.periodLabel}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {tx.profileName}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tx.type === "INCOME"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                        }`}
                      >
                        {tx.type === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">
                      {tx.categoryName}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{tx.description}</div>
                      {tx.notes && (
                        <div className="text-xs text-slate-400">{tx.notes}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {tx.paymentMethod}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-bold whitespace-nowrap ${
                        tx.type === "INCOME" ? "text-[#00695C]" : "text-rose-600"
                      }`}
                    >
                      {tx.type === "INCOME" ? "+" : "-"}
                      {formatRupiah(tx.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => onEdit(tx)}
                          title="Edit"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-[#E0F2F1] hover:text-[#00695C] transition"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tx)}
                          disabled={deletingId === tx.id}
                          title="Hapus"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 transition disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
