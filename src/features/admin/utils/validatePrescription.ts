import type { Rx } from "../types/admin";

export const totalPD = (rx: Rx) => (Number(rx.od.pd) || 0) + (Number(rx.os.pd) || 0);

const num = (v: string) => Number(v.replace(",", "."));

/**
 * Mengembalikan daftar masalah; array kosong berarti resep lolos.
 * Batas angka di bawah ini adalah asumsi awal toko. Minta RO Anda memastikannya.
 */
export function validatePrescription(rx: Rx): string[] {
  const issues: string[] = [];
  for (const [label, e] of [["Mata kanan", rx.od], ["Mata kiri", rx.os]] as const) {
    if (e.sph.trim() === "" || Number.isNaN(num(e.sph))) issues.push(`${label}: SPH belum diisi dengan angka.`);
    else if (Math.abs(num(e.sph)) > 20) issues.push(`${label}: SPH di luar batas -20 sampai +20.`);
    const cyl = num(e.cyl || "0");
    if (Number.isNaN(cyl) || Math.abs(cyl) > 6) issues.push(`${label}: CYL harus angka antara -6 dan +6.`);
    else if (cyl !== 0) {
      const axis = num(e.axis);
      if (!(axis >= 1 && axis <= 180)) issues.push(`${label}: AXIS wajib 1-180 jika ada CYL.`);
    }
    if (e.add && !(num(e.add) >= 0.5 && num(e.add) <= 4)) issues.push(`${label}: ADD biasanya +0.50 sampai +4.00.`);
    if (!(num(e.pd) >= 25 && num(e.pd) <= 40)) issues.push(`${label}: PD harus antara 25 dan 40 mm.`);
  }
  const pd = totalPD(rx);
  if (pd && (pd < 54 || pd > 67)) issues.push(`Total PD ${pd} mm tidak biasa, cek ulang.`);
  if (Math.abs(num(rx.od.pd) - num(rx.os.pd)) > 2) issues.push("Selisih PD kanan dan kiri lebih dari 2 mm.");
  return issues;
}