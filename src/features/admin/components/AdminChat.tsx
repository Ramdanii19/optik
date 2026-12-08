"use client";

import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import type { Order } from "../types/admin";
import { formatDate, waLink, yearsSince } from "../utils/customerUtils";
import { Icon, PageHeader, Tabs, btn, card, input } from "./AdminUI";

type Kind = "siap" | "revisi" | "cek-mata";
const KEY = "optik-abc-chat-dibuka";

// Ubah kalimat pesan di sini.
const MESSAGE: Record<Kind, (name: string, order: Order, store: string) => string> = {
  siap: (name, o, store) =>
    `Halo ${name}, kacamata Anda dengan nomor nota ${o.id} sudah siap diambil di ${store}. Terima kasih.`,
  revisi: (name, o, store) =>
    `Halo ${name}, kami dari ${store}. Mohon kirim ulang foto resep untuk pesanan ${o.id}.${o.note ? ` Catatan: ${o.note}` : ""}`,
  "cek-mata": (name, o, store) =>
    `Halo ${name}, resep terakhir Anda tercatat ${formatDate(o.createdAt)}. Sudah waktunya cek mata ulang di ${store}.`,
};

function readOpened(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export default function AdminChat() {
  const { orders, customers, settings } = useAdmin();
  const [kind, setKind] = useState<Kind>("siap");
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState(readOpened);

  // Resep terbaru per pelanggan, untuk pengingat cek mata (lebih dari 2 tahun).
  const latest = customers.flatMap((c) =>
    orders.filter((o) => o.customerId === c.id && o.rx).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 1),
  );
  const groups: Record<Kind, Order[]> = {
    siap: orders.filter((o) => o.status === "siap"),
    revisi: orders.filter((o) => o.status === "revisi"),
    "cek-mata": latest.filter((o) => yearsSince(o.createdAt) > 2),
  };

  const rows = groups[kind]
    .map((order) => {
      const customer = customers.find((c) => c.id === order.customerId)!;
      return { order, customer, message: MESSAGE[kind](customer.name, order, settings.profile.name), key: `${kind}:${order.id}` };
    })
    .filter((r) => `${r.customer.name} ${r.customer.phone} ${r.order.id}`.toLowerCase().includes(query.trim().toLowerCase()));

  const mark = (key: string) => {
    const next = [...new Set([...opened, key])];
    setOpened(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <>
      <PageHeader title="Chat WhatsApp" desc="Klik Kirim WA, pesannya sudah terisi. Tinggal tekan kirim di WhatsApp." />

      <section className={`${card} flex flex-wrap items-center gap-3`}>
        <input type="search" className={`${input} min-w-56 flex-1`} placeholder="Cari nama, nomor, atau nota..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <Tabs value={kind} onChange={setKind}
          items={[["siap", `Siap Diambil (${groups.siap.length})`], ["revisi", `Minta Foto Resep (${groups.revisi.length})`], ["cek-mata", `Cek Mata Ulang (${groups["cek-mata"].length})`]]} />
      </section>

      <section className={card}>
        {rows.length === 0 && <p className="text-sm text-slate-500">Tidak ada pelanggan di daftar ini.</p>}
        {rows.map((r) => {
          const done = opened.includes(r.key);
          return (
            <div key={r.key} className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3 text-sm last:border-0">
              <div className="w-48">
                <b>{r.customer.name}</b><br />
                <span className="tabular-nums text-slate-500">{r.customer.phone}</span><br />
                <span className="tabular-nums text-slate-500">{r.order.id}</span>
              </div>
              <p className="min-w-64 flex-1 rounded-xl bg-slate-50 p-3">{r.message}</p>
              <div className="flex w-36 flex-col items-center gap-1">
                <a href={waLink(r.customer.phone, r.message)} target="_blank" rel="noreferrer" onClick={() => mark(r.key)}
                  className={`${done ? btn.ghost : btn.primary} w-full`}>
                  <Icon name="send" /> {done ? "Kirim Lagi" : "Kirim WA"}
                </a>
                {done && <span className="text-xs text-slate-500">Chat sudah dibuka</span>}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}