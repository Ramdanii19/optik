
import type { Prescription } from "../types/admin";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validatePrescription(
  prescription: Prescription | null
): ValidationResult {
  const errors: string[] = [];

  if (!prescription) {
    return {
      valid: false,
      errors: ["Data resep belum tersedia."],
    };
  }

  const isNumber = (value: string) => {
    const normalized = value
      .trim()
      .replace(",", ".");

    return (
      /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(
        normalized
      ) &&
      Number.isFinite(Number(normalized))
    );
  };

  const toNumber = (value: string) =>
    Number(value.trim().replace(",", "."));

  const eyes = [
    {
      label: "OD (Mata Kanan)",
      data: prescription.od,
    },
    {
      label: "OS (Mata Kiri)",
      data: prescription.os,
    },
  ];

  eyes.forEach(({ label, data }) => {
    // Pemeriksaan SPH

    if (!data.sph.trim()) {
      errors.push(`${label}: SPH wajib diisi.`);
    } else if (!isNumber(data.sph)) {
      errors.push(
        `${label}: SPH harus berupa angka.`
      );
    }

    // Pemeriksaan CYL

    if (!data.cyl.trim()) {
      errors.push(`${label}: CYL wajib diisi.`);
    } else if (!isNumber(data.cyl)) {
      errors.push(
        `${label}: CYL harus berupa angka.`
      );
    }

    // AXIS diperlukan jika CYL tidak nol

    const axisRequired =
      isNumber(data.cyl) &&
      toNumber(data.cyl) !== 0;

    if (axisRequired && !data.axis.trim()) {
      errors.push(
        `${label}: AXIS wajib diisi jika CYL tidak nol.`
      );
    }

    if (data.axis.trim()) {
      const axis = toNumber(data.axis);

      if (
        !isNumber(data.axis) ||
        !Number.isInteger(axis) ||
        axis < 1 ||
        axis > 180
      ) {
        errors.push(
          `${label}: AXIS harus berupa bilangan bulat antara 1–180.`
        );
      }
    }

    // ADD bersifat opsional

    if (
      data.add.trim() &&
      !isNumber(data.add)
    ) {
      errors.push(
        `${label}: ADD harus berupa angka.`
      );
    }
  });

  // Pemeriksaan PD

  if (!prescription.pd.trim()) {
    errors.push("Pupillary Distance (PD) wajib diisi.");
  } else if (
    !isNumber(prescription.pd) ||
    toNumber(prescription.pd) <= 0
  ) {
    errors.push(
      "PD harus berupa angka yang lebih besar dari nol."
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
