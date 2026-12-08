"use client";

import type { ReactNode } from "react";
import { STATUS } from "../data/adminData";
import type { OrderStatus, Rx } from "../types/admin";

export const card = "min-w-0 rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(24,24,36,0.05)]";
export const input =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[var(--admin-dark,#072f2e)] focus:ring-2 focus:ring-[var(--admin-accent,#c99738)]";
const base =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";
export const btn = {
  primary: `${base} bg-[var(--admin-dark,#072f2e)] text-white hover:brightness-125`,
  lime: `${base} bg-[var(--admin-accent,#c99738)] text-[var(--admin-dark,#072f2e)] hover:brightness-95`,
  ghost: `${base} bg-slate-100 text-slate-700 hover:bg-slate-200`,
  danger: `${base} bg-red-50 text-red-700 hover:bg-red-100`,
};

export const Icon = ({ name, className = "" }: { name: string; className?: string }) => (
  <span aria-hidden className={`material-symbols-outlined shrink-0 !text-[20px] ${className}`}>{name}</span>
);

export const Badge = ({ status }: { status: OrderStatus }) => (
  <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[status].color}`}>
    {STATUS[status].label}
  </span>
);

export const PageHeader = ({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-slate-500">{desc}</p>
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export const Stat = ({ label, value, icon, onClick }: { label: string; value: ReactNode; icon: string; onClick?: () => void }) => (
  <button type="button" onClick={onClick} disabled={!onClick}
    className={`${card} flex items-center justify-between text-left enabled:cursor-pointer enabled:hover:ring-2 enabled:hover:ring-[var(--admin-accent,#c99738)]`}>
    <div>
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-3xl font-bold tabular-nums">{value}</div>
    </div>
    <span className="rounded-xl bg-[var(--admin-accent,#c99738)]/50 p-3 leading-none"><Icon name={icon} /></span>
  </button>
);

export function Tabs<T extends string>({ items, value, onChange }: { items: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(([key, label]) => (
        <button key={key} type="button" onClick={() => onChange(key)} className={value === key ? btn.primary : btn.ghost}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button autoFocus type="button" aria-label="Tutup" onClick={onClose} className="cursor-pointer rounded-full p-1 hover:bg-slate-100">
            <Icon name="close" />
          </button>
        </div>
        <div className="flex flex-col gap-3">{children}</div>
      </div>
    </div>
  );
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex flex-col gap-1 text-sm font-semibold text-slate-600">{label}{children}</label>
);

export const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) => (
  <div className="flex items-center justify-between gap-4 py-2">
    <span className="text-sm">{label}</span>
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition ${checked ? "bg-[var(--admin-dark,#072f2e)]" : "bg-slate-300"}`}>
      <span className={`absolute top-1 h-4 w-4 rounded-full transition-all ${checked ? "left-6 bg-[var(--admin-accent,#c99738)]" : "left-1 bg-white"}`} />
    </button>
  </div>
);

export const EMPTY_RX: Rx = {
  od: { sph: "", cyl: "", axis: "", add: "", pd: "" },
  os: { sph: "", cyl: "", axis: "", add: "", pd: "" },
};

/** Tabel ukuran lensa. Bisa diisi kalau onChange diberikan. */
export function RxTable({ rx, onChange }: { rx: Rx; onChange?: (rx: Rx) => void }) {
  const cols = ["sph", "cyl", "axis", "add", "pd"] as const;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-center text-sm tabular-nums">
        <thead className="text-xs uppercase text-slate-500">
          <tr><th className="p-1 text-left">Mata</th>{cols.map((c) => <th key={c} className="p-1">{c}</th>)}</tr>
        </thead>
        <tbody>
          {(["od", "os"] as const).map((side) => (
            <tr key={side} className="border-t border-slate-100">
              <th className="whitespace-nowrap p-1 text-left">{side === "od" ? "Kanan (OD)" : "Kiri (OS)"}</th>
              {cols.map((c) => (
                <td key={c} className="p-1">
                  {onChange ? (
                    <input aria-label={`${side} ${c}`} inputMode="decimal" className={`${input} min-w-16 px-1 text-center`}
                      value={rx[side][c]} onChange={(e) => onChange({ ...rx, [side]: { ...rx[side], [c]: e.target.value } })} />
                  ) : (
                    rx[side][c] || "-"
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}