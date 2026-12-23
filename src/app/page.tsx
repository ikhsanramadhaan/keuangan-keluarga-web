"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  CalendarRange,
  ArrowLeftRight,
  Settings2,
  Download,
  RefreshCw,
  Wifi,
  WifiOff,
  Plus,
  Wallet,
} from "lucide-react";
import { api, WS_URL } from "@/lib/api";
import { MONTHS_ID } from "@/lib/format";
import type {
  BudgetCategory,
  DashboardData,
  MasterBudgetData,
  Profile,
  Transaction,
  YearlyRecapData,
} from "@/lib/types";
import DashboardTab from "@/components/DashboardTab";
import YearlyRecapTab from "@/components/YearlyRecapTab";
import TransactionsTab from "@/components/TransactionsTab";
import MasterBudgetTab from "@/components/MasterBudgetTab";
import TransactionModal from "@/components/TransactionModal";

type TabId = "dashboard" | "recap" | "transactions" | "master";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // Default November 2026 (matches seed demo)
  const [txMonthFilter, setTxMonthFilter] = useState<number | null>(11);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("ALL");

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [categories, setCategories] = useState<BudgetCategory[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [yearlyRecap, setYearlyRecap] = useState<YearlyRecapData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [master, setMaster] = useState<MasterBudgetData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  // Modal state
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      setError(null);
      const [profs, cats, dash, recap, txs, mst] = await Promise.all([
        api.listProfiles(),
        api.listCategories(),
        api.getDashboard(year, month, selectedProfileId),
        api.getYearlyRecap(year, selectedProfileId),
        api.listTransactions({
          year,
          month: txMonthFilter ?? undefined,
          profileId: selectedProfileId,
        }),
        api.getMasterBudget(),
      ]);
      setProfiles(profs);
      setCategories(cats);
      setDashboard(dash);
      setYearlyRecap(recap);
      setTransactions(txs);
      setMaster(mst);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke Backend API. Pastikan server Ktor berjalan."
      );
    } finally {
      setLoading(false);
    }
  }, [year, month, txMonthFilter, selectedProfileId]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Real-time WebSocket sync listener
  const refreshRef = useRef(refreshAll);
  refreshRef.current = refreshAll;

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;

    function connect() {
      if (disposed) return;
      try {
        ws = new WebSocket(WS_URL);
        ws.onopen = () => setWsConnected(true);
        ws.onmessage = (evt) => {
          try {
            const payload = JSON.parse(evt.data);
            if (payload.entity && payload.entity !== "SYSTEM") {
              refreshRef.current();
            }
          } catch {
            // ignore non-json message
          }
        };
        ws.onclose = () => {
          setWsConnected(false);
          if (!disposed) {
            reconnectTimer = setTimeout(connect, 4000);
          }
        };
        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        setWsConnected(false);
        if (!disposed) {
          reconnectTimer = setTimeout(connect, 5000);
        }
      }
    }

    connect();
    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  function openNewTx() {
    setEditingTx(null);
    setTxModalOpen(true);
  }

  function openEditTx(tx: Transaction) {
    setEditingTx(tx);
    setTxModalOpen(true);
  }

  async function handleDeleteTx(tx: Transaction) {
    await api.deleteTransaction(tx.id);
    await refreshAll();
  }

  const tabs: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard Bulanan", icon: LayoutDashboard },
    { id: "recap", label: "Rekap Tahunan", icon: CalendarRange },
    { id: "transactions", label: "Riwayat Transaksi", icon: ArrowLeftRight },
    { id: "master", label: "Master Anggaran", icon: Settings2 },
  ];

  const defaultTxDate = `${year}-${String(month).padStart(2, "0")}-15`;

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      {/* Top Emerald Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#00695C] text-white shadow-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                <Wallet className="h-5 w-5 text-emerald-100" />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight tracking-tight">
                  Keuangan Keluarga
                </h1>
                <p className="text-xs text-emerald-100/90">
                  Monitoring &amp; Budgeting Multi-User Terintegrasi
                </p>
              </div>
            </div>

            {/* Global Controls: Sync Status + Period + Profile + Excel Download */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  wsConnected
                    ? "bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-300/40"
                    : "bg-white/10 text-emerald-100/70"
                }`}
                title="Status sinkronisasi real-time WebSocket"
              >
                {wsConnected ? (
                  <Wifi className="h-3.5 w-3.5" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" />
                )}
                {wsConnected ? "Live Sync" : "Offline Sync"}
              </span>

              <select
                value={month}
                onChange={(e) => {
                  const m = Number(e.target.value);
                  setMonth(m);
                  setTxMonthFilter(m);
                }}
                className="rounded-xl bg-white/15 px-3 py-1.5 text-sm font-medium text-white border border-white/20 outline-none focus:bg-white/20"
              >
                {MONTHS_ID.map((name, i) => (
                  <option key={name} value={i + 1} className="text-slate-800">
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-xl bg-white/15 px-3 py-1.5 text-sm font-medium text-white border border-white/20 outline-none focus:bg-white/20"
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y} className="text-slate-800">
                    {y}
                  </option>
                ))}
              </select>

              <select
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
                className="rounded-xl bg-white/15 px-3 py-1.5 text-sm font-medium text-white border border-white/20 outline-none focus:bg-white/20"
              >
                <option value="ALL" className="text-slate-800">
                  Gabungan
                </option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id} className="text-slate-800">
                    {p.name}
                  </option>
                ))}
              </select>

              <a
                href={api.excelReportUrl(year, month)}
                download
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-sm font-semibold text-[#004D40] shadow-sm hover:bg-[#E0F2F1] transition"
              >
                <Download className="h-4 w-4" />
                Download Report Excel
              </a>

              <button
                onClick={refreshAll}
                title="Refresh Data"
                className="rounded-xl bg-white/15 p-1.5 text-white hover:bg-white/25 transition"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto pb-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                    active
                      ? "border-white text-white"
                      : "border-transparent text-emerald-100/80 hover:text-white hover:border-emerald-200/50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={refreshAll}
              className="rounded-lg bg-red-100 px-3 py-1 text-xs font-semibold hover:bg-red-200"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="flex items-center justify-center py-24 text-slate-500 text-sm">
            <RefreshCw className="h-5 w-5 animate-spin mr-2 text-[#00695C]" />
            Memuat data keuangan...
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && dashboard && (
              <DashboardTab
                data={dashboard}
                onQuickAdd={openNewTx}
                onGoRecap={() => setActiveTab("recap")}
                onGoMaster={() => setActiveTab("master")}
              />
            )}

            {activeTab === "recap" && yearlyRecap && (
              <YearlyRecapTab data={yearlyRecap} />
            )}

            {activeTab === "transactions" && (
              <TransactionsTab
                transactions={transactions}
                profiles={profiles}
                categories={categories}
                selectedMonth={txMonthFilter}
                selectedProfileId={selectedProfileId}
                onMonthChange={setTxMonthFilter}
                onProfileChange={setSelectedProfileId}
                onAdd={openNewTx}
                onEdit={openEditTx}
                onDelete={handleDeleteTx}
              />
            )}

            {activeTab === "master" && master && (
              <MasterBudgetTab master={master} onRefresh={refreshAll} />
            )}
          </>
        )}
      </main>

      {/* Floating Quick Add Button on mobile/small screens */}
      <button
        onClick={openNewTx}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#00695C] px-5 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-[#004D40] transition sm:hidden"
      >
        <Plus className="h-5 w-5" />
        Transaksi
      </button>

      {/* Transaction Add / Edit Modal */}
      <TransactionModal
        open={txModalOpen}
        profiles={profiles}
        categories={categories}
        editing={editingTx}
        defaultDate={defaultTxDate}
        defaultProfileId={selectedProfileId}
        onClose={() => setTxModalOpen(false)}
        onSaved={refreshAll}
      />
    </div>
  );
}
