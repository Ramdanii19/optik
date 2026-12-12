import type { Eye, PrescriptionValues } from "@/features/lens/components/PrescriptionTable";

const EYE_LABEL: Record<Eye, string> = {
  od: "mata kanan (OD)",
  os: "mata kiri (OS)",
};

const isQuarter = (value: number) =>
  Math.abs(value * 4 - Math.round(value * 4)) < 1e-6;

function parsePowerValue(raw: string): { value: number | null; valid: boolean } {
  const normalized = raw.trim().replace(",", ".");
  if (normalized === "" || normalized === "-" || normalized === "—") {
    return { value: null, valid: true };
  }
  if (/^(pl|plano)$/i.test(normalized)) {
    return { value: 0, valid: true };
  }
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return { value: null, valid: false };
  }
  return { value: parsed, valid: true };
}

export function validatePrescriptionAndPd({
  prescription,
  totalPdMode,
  pdRight,
  pdLeft,
  pdTotal,
}: {
  prescription: PrescriptionValues;
  totalPdMode: boolean;
  pdRight: string;
  pdLeft: string;
  pdTotal: string;
}): string | null {
  for (const eye of ["od", "os"] as Eye[]) {
    const data = prescription[eye];
    const label = EYE_LABEL[eye];
    const sph = parsePowerValue(data.sph);
    const cyl = parsePowerValue(data.cyl);
    const axis = parsePowerValue(data.axis);
    const add = parsePowerValue(data.add);

    if (!sph.valid || !cyl.valid || !axis.valid || !add.valid) {
      return `Semua nilai resep ${label} harus berupa angka yang valid.`;
    }

    if (sph.value === null && cyl.value === null) {
      return `SPH atau CYL ${label} wajib diisi (isi 0 bila plano).`;
    }

    if (
      sph.value !== null &&
      (sph.value < -25 || sph.value > 25 || !isQuarter(sph.value))
    ) {
      return `SPH ${label} harus kelipatan 0,25 antara -25 dan +25.`;
    }

    if (
      cyl.value !== null &&
      (cyl.value < -10 || cyl.value > 10 || !isQuarter(cyl.value))
    ) {
      return `CYL ${label} harus kelipatan 0,25 antara -10 dan +10.`;
    }

    if (cyl.value !== null && cyl.value !== 0 && axis.value === null) {
      return `Aksis ${label} wajib diisi karena ada silinder.`;
    }

    if (
      axis.value !== null &&
      (!Number.isInteger(axis.value) || axis.value < 0 || axis.value > 180)
    ) {
      return `Aksis ${label} harus bilangan bulat antara 0–180.`;
    }

    if (
      add.value !== null &&
      (add.value < 0.5 || add.value > 4 || !isQuarter(add.value))
    ) {
      return `ADD ${label} harus kelipatan 0,25 antara +0,50 dan +4,00.`;
    }
  }

  if (totalPdMode) {
    const total = parsePowerValue(pdTotal);
    if (!total.valid || total.value === null) {
      return "Masukkan nilai total PD yang valid.";
    }
    if (total.value < 45 || total.value > 80) {
      return "PD total harus antara 45–80 mm.";
    }
    return null;
  }

  const right = parsePowerValue(pdRight);
  const left = parsePowerValue(pdLeft);
  if (!right.valid || !left.valid || right.value === null || left.value === null) {
    return "Masukkan PD mata kanan dan kiri sesuai hasil pemeriksaan.";
  }
  if (right.value < 22 || right.value > 40) {
    return "PD mata kanan harus antara 22–40 mm.";
  }
  if (left.value < 22 || left.value > 40) {
    return "PD mata kiri harus antara 22–40 mm.";
  }
  const sum = right.value + left.value;
  if (sum < 45 || sum > 80) {
    return "PD total (kanan + kiri) harus antara 45–80 mm.";
  }

  return null;
}
