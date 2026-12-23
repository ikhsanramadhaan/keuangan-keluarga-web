"use client";

import { useState } from "react";
import {
  UserPlus,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type {
  BudgetCategory,
  MasterBudgetData,
  ProfileBudgetSummary,
  TransactionType,
} from "@/lib/types";

interface Props {
  master: MasterBudgetData;
  onRefresh: () => Promise<void>;
}

const COLOR_PRESETS = [
  "#00695C",
  "#00897B",
  "#0F766E",
  "#2E7D32",
  "#1565C0",
  "#6A1B9A",
  "#C62828",
  "#EF6C00",
];

export default function MasterBudgetTab({ master, onRefresh }: Props) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    master.profiles[0]?.profileId || ""
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add/Edit Profile Form
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profName, setProfName] = useState("");
  const [profRole, setProfRole] = useState("Anggota");
  const [profColor, setProfColor] = useState("#00695C");

  // Add Category Inline Form
  const [addingCatType, setAddingCatType] = useState<TransactionType | null>(null);
  const [newCatName, setNewCatName] = useState("");
  const [newCatAmount, setNewCatAmount] = useState("");

  // Edit Category Inline
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [editCatAmount, setEditCatAmount] = useState("");

  const activeProfile: ProfileBudgetSummary | undefined =
    master.profiles.find((p) => p.profileId === selectedProfileId) ||
    master.profiles[0];

  function openNewProfile() {
    setEditingProfileId(null);
    setProfName("");
    setProfRole("Anggota");
    setProfColor("#00897B");
    setShowProfileForm(true);
    setError(null);
  }

  function openEditProfile(p: ProfileBudgetSummary) {
    setEditingProfileId(p.profileId);
    setProfName(p.profileName);
    setProfRole(p.roleLabel);
    setProfColor(p.colorHex);
    setShowProfileForm(true);
    setError(null);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      if (editingProfileId) {
        await api.updateProfile(editingProfileId, {
          name: profName.trim(),
          roleLabel: profRole.trim() || "Anggota",
          colorHex: profColor,
        });
      } else {
        const created = await api.createProfile({
          name: profName.trim(),
          roleLabel: profRole.trim() || "Anggota",
          colorHex: profColor,
        });
        setSelectedProfileId(created.id);
      }
      setShowProfileForm(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setBusy(false);
    }
  }

  async function removeProfile(p: ProfileBudgetSummary) {
    if (
      !confirm(
        `Hapus profil "${p.profileName}" beserta seluruh kategori dan transaksinya?`
      )
    )
      return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteProfile(p.profileId);
      await onRefresh();
      setSelectedProfileId("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus profil.");
    } finally {
      setBusy(false);
    }
  }

  async function addCategory(type: TransactionType) {
    if (!activeProfile || !newCatName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const amt = Number(newCatAmount.replace(/[^\d]/g, "")) || 0;
      await api.createCategory({
        profileId: activeProfile.profileId,
        type,
        name: newCatName.trim(),
        budgetAmount: amt,
      });
      setNewCatName("");
      setNewCatAmount("");
      setAddingCatType(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah kategori.");
    } finally {
      setBusy(false);
    }
  }

  function startEditCat(cat: BudgetCategory) {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
    setEditCatAmount(String(Math.round(cat.budgetAmount)));
    setError(null);
  }

  async function saveEditCat(id: string) {
    if (!editCatName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const amt = Number(editCatAmount.replace(/[^\d]/g, "")) || 0;
      await api.updateCategory(id, {
        name: editCatName.trim(),
        budgetAmount: amt,
      });
      setEditingCatId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengedit kategori.");
    } finally {
      setBusy(false);
    }
  }

  async function removeCategory(cat: BudgetCategory) {
    if (!confirm(`Hapus kategori "${cat.name}" (${cat.profileName})?`)) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteCategory(cat.id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus kategori.");
    } finally {
      setBusy(false);
    }
  }

  function renderCategoryCard(
    title: string,
    type: TransactionType,
    items: BudgetCategory[],
    total: number
  ) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between bg-[#E0F2F1]/70 px-5 py-3.5 border-b border-[#00695C]/20">
          <div>
            <h4 className="text-sm font-bold text-[#004D40]">
              {title} — {activeProfile?.profileName}
            </h4>
            <p className="text-xs text-[#00695C]">
              Total: {formatRupiah(total)}
            </p>
          </div>
          <button
            onClick={() => {
              setAddingCatType(type);
              setNewCatName("");
              setNewCatAmount("");
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-[#00695C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#004D40] transition"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {addingCatType === type && (
            <div className="flex flex-wrap items-center gap-2 bg-emerald-50/50 px-5 py-3">
              <input
                type="text"
                placeholder="Nama kategori / sumber..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 min-w-[160px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#00695C]"
              />
              <input
                type="text"
                inputMode="numeric"
                placeholder="Nominal Rp"
                value={newCatAmount}
                onChange={(e) => setNewCatAmount(e.target.value.replace(/[^\d]/g, ""))}
                className="w-36 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-right outline-none focus:border-[#00695C]"
              />
              <button
                onClick={() => addCategory(type)}
                disabled={busy}
                className="rounded-lg bg-[#00695C] p-1.5 text-white hover:bg-[#004D40]"
                title="Simpan"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => setAddingCatType(null)}
                className="rounded-lg bg-slate-200 p-1.5 text-slate-600 hover:bg-slate-300"
                title="Batal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-400">
              Belum ada item. Klik tombol Tambah di atas.
            </div>
          ) : (
            items.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-slate-50 transition"
              >
                {editingCatId === cat.id ? (
                  <>
                    <input
                      type="text"
                      value={editCatName}
                      onChange={(e) => setEditCatName(e.target.value)}
                      className="flex-1 rounded-lg border border-[#00695C] px-2.5 py-1 text-sm outline-none"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={editCatAmount}
                      onChange={(e) =>
                        setEditCatAmount(e.target.value.replace(/[^\d]/g, ""))
                      }
                      className="w-32 rounded-lg border border-[#00695C] px-2.5 py-1 text-sm text-right outline-none"
                    />
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => saveEditCat(cat.id)}
                        disabled={busy}
                        className="rounded-lg bg-[#00695C] p-1.5 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingCatId(null)}
                        className="rounded-lg bg-slate-200 p-1.5 text-slate-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {cat.name}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-slate-900">
                        {formatRupiah(cat.budgetAmount)}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => startEditCat(cat)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-[#E0F2F1] hover:text-[#00695C]"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => removeCategory(cat)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Ringkasan Anggaran Bulanan Comparison Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#E0F2F1]/70 px-5 py-3.5 border-b border-[#00695C]/20">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#00695C]" />
            <h3 className="text-sm font-bold text-[#004D40]">
              Ringkasan Anggaran Bulanan (Perbandingan Profil &amp; Gabungan)
            </h3>
          </div>
          <button
            onClick={openNewProfile}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00695C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#004D40] transition"
          >
            <UserPlus className="h-4 w-4" /> Tambah Profil Baru
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#00695C] text-white text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Profil</th>
                <th className="px-5 py-3 text-left">Peran</th>
                <th className="px-5 py-3 text-right">Target Pemasukan</th>
                <th className="px-5 py-3 text-right">Anggaran Pengeluaran</th>
                <th className="px-5 py-3 text-right">Estimasi Surplus / Defisit</th>
                <th className="px-5 py-3 text-right">Rasio %</th>
                <th className="px-5 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {master.profiles.map((p) => (
                <tr key={p.profileId} className="hover:bg-slate-50 transition">
                  <td className="px-5 py-3 font-semibold text-slate-800 flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: p.colorHex }}
                    />
                    {p.profileName}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{p.roleLabel}</td>
                  <td className="px-5 py-3 text-right font-medium text-emerald-700">
                    {formatRupiah(p.totalIncomeTarget)}
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-slate-800">
                    {formatRupiah(p.totalExpenseBudget)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-semibold ${
                      p.estimatedSurplus >= 0 ? "text-[#00695C]" : "text-red-600"
                    }`}
                  >
                    {formatRupiah(p.estimatedSurplus)}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-600">
                    {p.expenseRatioPercent.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => openEditProfile(p)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-[#E0F2F1] hover:text-[#00695C]"
                        title="Edit Profil"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => removeProfile(p)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Hapus Profil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#E0F2F1] font-bold text-[#004D40] border-t-2 border-[#00695C]">
                <td className="px-5 py-3.5" colSpan={2}>
                  GABUNGAN KELUARGA
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(master.combinedIncomeTarget)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(master.combinedExpenseBudget)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {formatRupiah(master.combinedEstimatedSurplus)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  {master.combinedExpenseRatioPercent.toFixed(1)}%
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Add/Edit Profile Modal Inline */}
      {showProfileForm && (
        <form
          onSubmit={saveProfile}
          className="rounded-2xl bg-white p-5 border-2 border-[#00695C]/30 shadow-md space-y-4"
        >
          <h4 className="text-sm font-bold text-[#004D40]">
            {editingProfileId ? "Edit Profil Anggota" : "Tambah Profil Anggota Baru"}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Profil
              </label>
              <input
                type="text"
                value={profName}
                onChange={(e) => setProfName(e.target.value)}
                required
                placeholder="Misal: Anak, Orang Tua, dll."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#00695C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Peran / Label
              </label>
              <input
                type="text"
                value={profRole}
                onChange={(e) => setProfRole(e.target.value)}
                placeholder="Suami / Istri / Anak"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#00695C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Warna Indikator
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                {COLOR_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setProfColor(hex)}
                    className={`h-6 w-6 rounded-full transition ${
                      profColor === hex ? "ring-2 ring-offset-2 ring-[#00695C]" : ""
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowProfileForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#00695C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#004D40]"
            >
              {busy ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </div>
        </form>
      )}

      {/* Profile Selector Pills */}
      {master.profiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Kelola Master Anggaran untuk:
            </span>
            {master.profiles.map((p) => {
              const active = activeProfile?.profileId === p.profileId;
              return (
                <button
                  key={p.profileId}
                  onClick={() => setSelectedProfileId(p.profileId)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition border ${
                    active
                      ? "bg-[#00695C] text-white border-[#00695C] shadow-sm"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: active ? "#E0F2F1" : p.colorHex,
                    }}
                  />
                  {p.profileName}
                </button>
              );
            })}
          </div>

          {activeProfile && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {renderCategoryCard(
                "Sumber Pemasukan",
                "INCOME",
                activeProfile.incomeCategories,
                activeProfile.totalIncomeTarget
              )}
              {renderCategoryCard(
                "Kategori Pengeluaran",
                "EXPENSE",
                activeProfile.expenseCategories,
                activeProfile.totalExpenseBudget
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
