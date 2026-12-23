export const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const PAYMENT_METHODS = ["Transfer Bank", "QRIS", "Tunai", "E-Wallet"];

export function formatRupiah(value: number): string {
  const isNeg = value < 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(value)));
  return isNeg ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatCompactRupiah(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return formatRupiah(value);
}

export function periodLabelFromDate(dateStr: string): string {
  if (!dateStr || !dateStr.includes("-")) return "";
  const [y, m] = dateStr.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return "";
  return `${MONTHS_ID[m - 1]} ${y}`;
}

export function getStatusBadgeClass(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("over")) {
    return "bg-red-50 text-red-700 ring-1 ring-red-200";
  }
  if (s.includes("mendekati") || s.includes("waspada")) {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  }
  return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
}

export function getProgressBarClass(pct: number): string {
  if (pct >= 100) return "bg-red-500";
  if (pct >= 80) return "bg-amber-500";
  return "bg-[#00695C]";
}
