import { ORDER_TYPE } from "../data/adminData";
import type { Customer, Order, Rx } from "../types/admin";

export const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function printHTML(title: string, body: string) {
  const w = window.open("", "_blank", "width=800,height=700");
  if (!w) return alert("Izinkan pop-up di browser untuk mencetak.");
  w.document.write(`<!doctype html><title>${esc(title)}</title><style>
    body{font:13px sans-serif;padding:24px;color:#1E293B}
    section{page-break-inside:avoid;margin-bottom:32px}
    table{border-collapse:collapse;width:100%;margin-top:8px}
    td,th{border:1px solid #94a3b8;padding:6px;text-align:center}
  </style>${body}`);
  w.document.close();
  w.focus();
  w.print();
}

export const rxTableHTML = (rx: Rx) =>
  `<table><tr><th>Mata</th><th>SPH</th><th>CYL</th><th>AXIS</th><th>ADD</th><th>PD</th></tr>${(
    [["Kanan (OD)", rx.od], ["Kiri (OS)", rx.os]] as const
  )
    .map(([n, e]) => `<tr><th>${n}</th>${[e.sph, e.cyl, e.axis, e.add, e.pd].map((v) => `<td>${esc(v || "-")}</td>`).join("")}</tr>`)
    .join("")}</table>`;

export function printSPK(orders: Order[], customers: Customer[]) {
  const body = orders
    .map((o) => {
      const name = customers.find((c) => c.id === o.customerId)?.name ?? "-";
      return `<section><h2>SPK Lab - ${esc(o.id)}</h2>
        <p>Pelanggan: <b>${esc(name)}</b><br>Tipe: ${ORDER_TYPE[o.type]}<br>
        Frame: ${esc(o.frame || "-")}<br>Lensa: ${esc(o.lens || "-")}<br>Meja: ${o.lab.table}</p>
        ${o.rx ? rxTableHTML(o.rx) : ""}<p>Catatan: ${esc(o.note || "-")}</p></section>`;
    })
    .join("");
  printHTML("SPK Lab", body);
}