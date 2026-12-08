import type { Rx } from "../types/admin";

const num = (value: string) => {
  if (!value.trim()) return NaN;

  return Number(value.replace(",", "."));
};

export const totalPD = (rx: Rx): number => {
  if (rx.pdMode === "total") {
    const total = num(rx.pdTotal ?? "");
    return Number.isFinite(total) ? total : 0;
  }

  const right = num(rx.od.pd);
  const left = num(rx.os.pd);

  return (
    (Number.isFinite(right) ? right : 0) +
    (Number.isFinite(left) ? left : 0)
  );
};

export function validatePrescription(rx: Rx): string[] {
  const issues: string[] = [];

  for (const [label, eye] of [
    ["Mata kanan", rx.od],
    ["Mata kiri", rx.os],
  ] as const) {
    const sph = num(eye.sph);

    // VALIDASI SPH
    if (!Number.isFinite(sph)) {
      issues.push(
        `${label}: SPH belum diisi dengan angka.`
      );
    } else if (Math.abs(sph) > 20) {
      issues.push(
        `${label}: SPH di luar batas -20 sampai +20.`
      );
    }

    // VALIDASI CYL
    const cyl = eye.cyl.trim()
      ? num(eye.cyl)
      : 0;

    if (
      !Number.isFinite(cyl) ||
      Math.abs(cyl) > 6
    ) {
      issues.push(
        `${label}: CYL harus angka antara -6 dan +6.`
      );
    }

    // VALIDASI AXIS
    if (
      (Number.isFinite(cyl) && cyl !== 0) ||
      eye.axis.trim() !== ""
    ) {
      const axis = num(eye.axis);

      if (
        !Number.isInteger(axis) ||
        axis < 1 ||
        axis > 180
      ) {
        issues.push(
          `${label}: AXIS harus berupa bilangan bulat 1–180.`
        );
      }
    }

    // VALIDASI ADD
    if (eye.add.trim()) {
      const add = num(eye.add);

      if (!Number.isFinite(add)) {
        issues.push(
          `${label}: ADD harus berupa angka.`
        );
      } else if (
        add !== 0 &&
        (add < 0.5 || add > 4)
      ) {
        issues.push(
          `${label}: ADD di luar rentang pemeriksaan toko.`
        );
      }
    }
  }

  // VALIDASI PD
  if (rx.pdMode === "total") {
    const pd = num(rx.pdTotal ?? "");

    if (!Number.isFinite(pd) || pd <= 0) {
      issues.push(
        "Masukkan Total PD sesuai hasil pemeriksaan."
      );
    }
  } else {
    const right = num(rx.od.pd);
    const left = num(rx.os.pd);

    if (!Number.isFinite(right) || right <= 0) {
      issues.push("PD mata kanan belum diisi dengan benar.");
    } else if (right < 25 || right > 40) {
      issues.push("PD mata kanan perlu diperiksa kembali.");
    }

    if (!Number.isFinite(left) || left <= 0) {
      issues.push("PD mata kiri belum diisi dengan benar.");
    } else if (left < 25 || left > 40) {
      issues.push("PD mata kiri perlu diperiksa kembali.");
    }

    if (
      Number.isFinite(right) &&
      Number.isFinite(left) &&
      Math.abs(right - left) > 2
    ) {
      issues.push(
        "Selisih PD kanan dan kiri lebih dari 2 mm. Cek ulang."
      );
    }
  }

  const pd = totalPD(rx);

  if (pd > 0 && (pd < 54 || pd > 67)) {
    issues.push(
      `Total PD ${pd} mm perlu diperiksa kembali.`
    );
  }

  return issues;
}