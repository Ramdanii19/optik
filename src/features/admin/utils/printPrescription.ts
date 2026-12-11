import type { Customer, Order } from "../types/admin";
import type { Settings } from "../types/settings";
import { formatDate } from "./customerUtils";
import { esc, printHTML, rxTableHTML } from "./printSPK";

export function printPrescription(order: Order, customer: Customer, settings: Settings) {
  if (!order.rx) return;
  const p = settings.profile;
  const stamp = settings.showStamp
    ? `<div style="margin-top:32px;display:inline-block;border:2px solid #0f4c4a;color:#0f4c4a;border-radius:12px;padding:12px;text-align:center">
        <b>${esc(p.name)}</b><br>Izin: ${esc(p.license)}<br>${esc(p.branch)}</div>`
    : "";
  printHTML(
    "Salinan Resep",
    `<h2>${esc(p.name)}</h2><p>${esc(p.address)} • ${esc(p.phone)}</p><hr>
     <h3>Salinan Resep Kacamata</h3>
     <p>Nama: <b>${esc(customer.name)}</b><br>No. Nota: ${esc(order.id)}<br>
     Tanggal: ${formatDate(order.createdAt)}<br>Dokter/Klinik: ${esc(order.doctor || "-")}</p>
     ${rxTableHTML(order.rx)}${stamp}`,
  );
}