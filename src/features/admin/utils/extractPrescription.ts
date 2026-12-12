import { readPrescription } from "@/features/lens/services/prescriptionService";
import type { Rx } from "../types/admin";

export async function extractPrescription(
  file: File,
  signal?: AbortSignal
) {
  const result = await readPrescription(file, signal);

  if (!result.isPrescription) {
    throw new Error(
      "Foto yang diunggah tidak terdeteksi sebagai resep kacamata."
    );
  }

  const { form, pd, warnings } = result;

  const hasSeparatePD =
    pd.right !== null && pd.left !== null;

  const rx: Rx = {
    od: {
      sph: form.od.sph,
      cyl: form.od.cyl,
      axis: form.od.axis,
      add: form.od.add,
      pd: pd.right !== null ? String(pd.right) : "",
    },

    os: {
      sph: form.os.sph,
      cyl: form.os.cyl,
      axis: form.os.axis,
      add: form.os.add,
      pd: pd.left !== null ? String(pd.left) : "",
    },

    pdMode:
      !hasSeparatePD && pd.total !== null
        ? "total"
        : "separate",

    pdTotal:
      pd.total !== null ? String(pd.total) : "",
  };

  return {
    rx,
    warnings,
  };
}