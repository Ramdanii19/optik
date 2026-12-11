"use client";

import { input } from "./AdminUI";

export type Period = "minggu" | "bulan" | "tahun" | "semua" | "rentang";
export interface PeriodValue {
  period: Period;
  from: string;
  to: string;
}

// Format YYYY-MM-DD sesuai jam lokal.
const dayKey = (d: Date) => d.toLocaleDateString("sv-SE");

/** Tanggal awal dan akhir periode. String kosong berarti tidak dibatasi. */
export function periodBounds({ period, from, to }: PeriodValue): [string, string] {
  const now = new Date();
  const today = dayKey(now);
  if (period === "minggu") {
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return [dayKey(monday), today];
  }
  if (period === "bulan") return [today.slice(0, 7) + "-01", today];
  if (period === "tahun") return [today.slice(0, 4) + "-01-01", today];
  if (period === "rentang") return [from, to];
  return ["", ""];
}

export function inPeriod(iso: string, value: PeriodValue) {
  const [start, end] = periodBounds(value);
  const key = dayKey(new Date(iso));
  return (!start || key >= start) && (!end || key <= end);
}

/** Teks rentang tanggal untuk judul laporan. Kosong jika Semua Waktu. */
export function periodLabel(value: PeriodValue) {
  const text = (key: string) =>
    new Date(key + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const [start, end] = periodBounds(value);
  if (start && end) return `Periode: ${text(start)} s/d ${text(end)}`;
  if (start) return `Periode: sejak ${text(start)}`;
  if (end) return `Periode: sampai ${text(end)}`;
  return "";
}

export default function PeriodFilter({ value, onChange }: { value: PeriodValue; onChange: (v: PeriodValue) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Periode" className={`${input} !w-auto !rounded-full`} value={value.period}
        onChange={(e) => onChange({ ...value, period: e.target.value as Period })}>
        <option value="semua">Semua Waktu</option>
        <option value="minggu">Minggu Ini</option>
        <option value="bulan">Bulan Ini</option>
        <option value="tahun">Tahun Ini</option>
        <option value="rentang">Pilih Tanggal</option>
      </select>
      {value.period === "rentang" && (
        <>
          <input type="date" aria-label="Dari tanggal" className={`${input} !w-auto`} value={value.from} max={value.to || undefined}
            onChange={(e) => onChange({ ...value, from: e.target.value })} />
          <span className="text-sm text-slate-500">s/d</span>
          <input type="date" aria-label="Sampai tanggal" className={`${input} !w-auto`} value={value.to} min={value.from || undefined}
            onChange={(e) => onChange({ ...value, to: e.target.value })} />
        </>
      )}
    </div>
  );
}