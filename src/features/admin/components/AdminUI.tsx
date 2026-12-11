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
  od: {
    sph: "",
    cyl: "",
    axis: "",
    add: "",
    pd: "",
  },
  os: {
    sph: "",
    cyl: "",
    axis: "",
    add: "",
    pd: "",
  },
  pdMode: "separate",
  pdTotal: "",
};

export function RxTable({
  rx,
  onChange,
}: {
  rx: Rx;
  onChange?: (rx: Rx) => void;
}) {
  const cols = ["sph", "cyl", "axis", "add"] as const;

  const totalMode = rx.pdMode === "total";

  const parseNumber = (value: string) => {
    const number = Number(value.replace(",", "."));
    return Number.isFinite(number) ? number : 0;
  };

  const total = totalMode
    ? parseNumber(rx.pdTotal ?? "")
    : parseNumber(rx.od.pd) + parseNumber(rx.os.pd);

  function updateValue(
    side: "od" | "os",
    field: keyof Rx["od"],
    value: string
  ) {
    onChange?.({
      ...rx,
      [side]: {
        ...rx[side],
        [field]: value,
      },
    });
  }

  function changePower(
    side: "od" | "os",
    field: "sph" | "cyl" | "add",
    amount: number
  ) {
    const current = parseNumber(rx[side][field]);
    const next = current + amount;

    updateValue(
      side,
      field,
      `${next > 0 ? "+" : ""}${next.toFixed(2)}`
    );
  }

  return (
    <div className="space-y-4">
      {/* TABEL RESEP MATA */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-center text-sm tabular-nums">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3 text-left">Mata</th>

              {cols.map((c) => (
                <th key={c} className="p-3">
                  {c}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {(["od", "os"] as const).map((side) => (
              <tr
                key={side}
                className="border-b border-slate-100"
              >
                <th className="whitespace-nowrap p-2 text-left">
                  <span className="mr-2 rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                    {side === "od" ? "R" : "L"}
                  </span>

                  {side === "od"
                    ? "OD (Kanan)"
                    : "OS (Kiri)"}
                </th>

                {cols.map((c) => (
                  <td key={c} className="p-1.5">
                    {onChange ? (
                      <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white">
                        {c !== "axis" && (
                          <button
                            type="button"
                            aria-label={`Kurangi ${side} ${c}`}
                            className="cursor-pointer rounded-l-lg px-2 py-2 text-slate-600 hover:bg-slate-100"
                            onClick={() =>
                              changePower(side, c, -0.25)
                            }
                          >
                            −
                          </button>
                        )}

                        <input
                          aria-label={`${side} ${c}`}
                          type={
                            c === "axis"
                              ? "number"
                              : "text"
                          }
                          inputMode={
                            c === "axis"
                              ? "numeric"
                              : "decimal"
                          }
                          min={
                            c === "axis" ? 1 : undefined
                          }
                          max={
                            c === "axis" ? 180 : undefined
                          }
                          step={
                            c === "axis" ? 1 : undefined
                          }
                          value={rx[side][c]}
                          placeholder={
                            c === "axis" ? "°" : "0.00"
                          }
                          onChange={(e) =>
                            updateValue(
                              side,
                              c,
                              e.target.value
                            )
                          }
                          className="w-14 bg-transparent py-2 text-center font-semibold outline-none"
                        />

                        {c !== "axis" && (
                          <button
                            type="button"
                            aria-label={`Tambah ${side} ${c}`}
                            className="cursor-pointer rounded-r-lg px-2 py-2 text-slate-600 hover:bg-slate-100"
                            onClick={() =>
                              changePower(side, c, 0.25)
                            }
                          >
                            +
                          </button>
                        )}
                      </div>
                    ) : (
                      rx[side][c] || "—"
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {onChange && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          AXIS wajib diisi jika nilai CYL tidak nol
          (rentang 1°–180°).
        </div>
      )}

      {/* JARAK TITIK PUPIL */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-bold">
          Jarak Titik Pupil (PD)
        </h3>

        <p className="mb-4 mt-1 text-xs text-slate-500">
          Masukkan jarak pupil sesuai hasil pemeriksaan.
        </p>

        {totalMode ? (
          <Field label="Total PD (mm)">
            {onChange ? (
              <input
                type="number"
                min="0"
                step="0.5"
                className={input}
                placeholder="Contoh: 62"
                value={rx.pdTotal ?? ""}
                onChange={(e) =>
                  onChange({
                    ...rx,
                    pdTotal: e.target.value,
                  })
                }
              />
            ) : (
              <span>{rx.pdTotal || "—"} mm</span>
            )}
          </Field>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="PD Mata Kanan (mm)">
              {onChange ? (
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className={input}
                  placeholder="Contoh: 31"
                  value={rx.od.pd}
                  onChange={(e) =>
                    updateValue(
                      "od",
                      "pd",
                      e.target.value
                    )
                  }
                />
              ) : (
                <span>{rx.od.pd || "—"} mm</span>
              )}
            </Field>

            <Field label="PD Mata Kiri (mm)">
              {onChange ? (
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className={input}
                  placeholder="Contoh: 31"
                  value={rx.os.pd}
                  onChange={(e) =>
                    updateValue(
                      "os",
                      "pd",
                      e.target.value
                    )
                  }
                />
              ) : (
                <span>{rx.os.pd || "—"} mm</span>
              )}
            </Field>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold text-[var(--admin-dark,#072f2e)]">
            Total PD: {total.toFixed(1)} mm
          </span>

          {onChange && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={totalMode}
                className="accent-[var(--admin-dark,#072f2e)]"
                onChange={(e) =>
                  onChange({
                    ...rx,
                    pdMode: e.target.checked
                      ? "total"
                      : "separate",
                  })
                }
              />

              Hanya mengetahui total PD
            </label>
          )}
        </div>
      </div>
    </div>
  );
}