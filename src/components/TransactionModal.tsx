"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Calendar, Wallet, Tag, CreditCard, FileText } from "lucide-react";
import { api } from "@/lib/api";
import {
  PAYMENT_METHODS,
  formatRupiah,
  periodLabelFromDate,
} from "@/lib/format";
import type {
  BudgetCategory,
  Profile,
  Transaction,
  TransactionType,
} from "@/lib/types";

interface Props {
  open: boolean;
  profiles: Profile[];
  categories: BudgetCategory[];
  editing?: Transaction | null;
  defaultDate?: string;
  defaultProfileId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function TransactionModal({
  open,
  profiles,
  categories,
  editing,
  defaultDate,
  defaultProfileId,
  onClose,
  onSaved,
}: Props) {
  const [date, setDate] = useState(defaultDate || "2026-11-25");
  const [profileId, setProfileId] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank");
  const [amountRaw, setAmountRaw] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editing) {
      setDate(editing.date);
      setProfileId(editing.profileId);
      setType(editing.type);
      setCategoryId(editing.categoryId || "");
      setCategoryName(editing.categoryName);
      setDescription(editing.description);
      setPaymentMethod(editing.paymentMethod);
      setAmountRaw(String(Math.round(editing.amount)));
      setNotes(editing.notes || "");
    } else {
      const initialDate =
        defaultDate || new Date().toISOString().slice(0, 10);
      setDate(initialDate);
      const initialProfile =
        defaultProfileId && defaultProfileId !== "ALL"
          ? defaultProfileId
          : profiles[0]?.id || "";
      setProfileId(initialProfile);
      setType("EXPENSE");
      setCategoryId("");
      setCategoryName("");
      setDescription("");
      setPaymentMethod("Transfer Bank");
      setAmountRaw("");
      setNotes("");
    }
  }, [open, editing, defaultDate, defaultProfileId, profiles]);

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (c) => c.profileId === profileId && c.type === type && c.isActive
      ),
    [categories, profileId, type]
  );

  useEffect(() => {
    if (!open) return;
    const match = filteredCategories.find(
      (c) => c.id === categoryId || c.name === categoryName
    );
    if (match) {
      setCategoryId(match.id);
      setCategoryName(match.name);
    } else if (filteredCategories.length > 0 && !editing) {
      setCategoryId(filteredCategories[0].id);
      setCategoryName(filteredCategories[0].name);
    } else if (filteredCategories.length === 0) {
      setCategoryId("");
    }
  }, [filteredCategories, open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  const periodLabel = periodLabelFromDate(date);
  const numericAmount = Number(amountRaw.replace(/[^\d]/g, "")) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!profileId) return setError("Silakan pilih profil pemilik.");
    if (!categoryName.trim()) return setError("Silakan pilih kategori.");
    if (!description.trim()) return setError("Deskripsi wajib diisi.");
    if (numericAmount <= 0) return setError("Jumlah harus lebih dari Rp 0.");

    setSaving(true);
    try {
      const payload = {
        date,
        profileId,
        categoryId: categoryId || null,
        categoryName: categoryName.trim(),
        type,
        description: description.trim(),
        paymentMethod,
        amount: numericAmount,
        notes: notes.trim() || null,
      };
      if (editing) {
        await api.updateTransaction(editing.id, payload);
      } else {
        await api.createTransaction(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan transaksi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#00695C] px-6 py-4 text-white">
          <div>
            <h2 className="text-lg font-semibold">
              {editing ? "Edit Transaksi" : "Input Transaksi Baru"}
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5">
              Periode otomatis: <span className="font-medium">{periodLabel || "-"}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Tipe Switcher */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Tipe Transaksi
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              {(["EXPENSE", "INCOME"] as TransactionType[]).map((t) => {
                const active = type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                      active
                        ? t === "INCOME"
                          ? "bg-[#00695C] text-white shadow-sm"
                          : "bg-rose-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    {t === "INCOME" ? "Pemasukan" : "Pengeluaran"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tanggal & Bulan/Periode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
                <Calendar className="h-3.5 w-3.5 text-[#00695C]" /> Tanggal
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Bulan / Periode (Otomatis)
              </label>
              <input
                type="text"
                readOnly
                value={periodLabel}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-[#00695C]"
              />
            </div>
          </div>

          {/* Pemilik & Kategori */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
                <Wallet className="h-3.5 w-3.5 text-[#00695C]" /> Pemilik Profil
              </label>
              <select
                value={profileId}
                onChange={(e) => setProfileId(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.roleLabel})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
                <Tag className="h-3.5 w-3.5 text-[#00695C]" /> Kategori (Master Anggaran)
              </label>
              {filteredCategories.length > 0 ? (
                <select
                  value={categoryId}
                  onChange={(e) => {
                    const selected = filteredCategories.find(
                      (c) => c.id === e.target.value
                    );
                    setCategoryId(selected?.id || "");
                    setCategoryName(selected?.name || "");
                  }}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none"
                >
                  {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatRupiah(c.budgetAmount)})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Nama kategori..."
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#00695C] outline-none"
                />
              )}
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Deskripsi Transaksi
            </label>
            <input
              type="text"
              placeholder="Contoh: Gajian November, Nafkah istri, Bayar Hape"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none"
            />
          </div>

          {/* Jumlah Rupiah */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Jumlah (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#00695C]">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={
                  numericAmount > 0
                    ? new Intl.NumberFormat("id-ID").format(numericAmount)
                    : ""
                }
                onChange={(e) => setAmountRaw(e.target.value.replace(/[^\d]/g, ""))}
                required
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-base font-semibold text-slate-900 focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none"
              />
            </div>
          </div>

          {/* Metode Pembayaran */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
              <CreditCard className="h-3.5 w-3.5 text-[#00695C]" /> Metode Pembayaran
            </label>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition border ${
                    paymentMethod === m
                      ? "bg-[#E0F2F1] text-[#004D40] border-[#00695C]"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Catatan */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
              <FileText className="h-3.5 w-3.5 text-[#00695C]" /> Catatan (Opsional)
            </label>
            <textarea
              rows={2}
              placeholder="Tambahkan keterangan tambahan jika perlu..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#00695C] focus:ring-2 focus:ring-[#00695C]/15 outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#00695C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#004D40] disabled:opacity-60 transition"
            >
              {saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
