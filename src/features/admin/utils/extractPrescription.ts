import type { Rx } from "../types/admin";

// SIMULASI OCR. Ganti isi extractPrescription() dengan panggilan API OCR asli.
export const SAMPLES: { label: string; doctor: string; rx: Rx }[] = [
  {
    label: "Minus ringan",
    doctor: "dr. Hendra, Sp.M",
    rx: {
      od: { sph: "-1.25", cyl: "0.00", axis: "", add: "", pd: "31.5" },
      os: { sph: "-1.50", cyl: "0.00", axis: "", add: "", pd: "31.5" },
    },
  },
  {
    label: "Silinder + Progresif",
    doctor: "Klinik Mata Nusantara",
    rx: {
      od: { sph: "-2.25", cyl: "-0.75", axis: "180", add: "+1.50", pd: "31.5" },
      os: { sph: "-2.00", cyl: "-0.50", axis: "175", add: "+1.50", pd: "31.0" },
    },
  },
  {
    label: "PD tidak wajar",
    doctor: "RS Kariadi",
    rx: {
      od: { sph: "-3.50", cyl: "0.00", axis: "", add: "", pd: "36.0" },
      os: { sph: "-3.25", cyl: "0.00", axis: "", add: "", pd: "32.0" },
    },
  },
];

export const extractPrescription = (sample: number) =>
  new Promise<(typeof SAMPLES)[number]>((resolve) => setTimeout(() => resolve(SAMPLES[sample]), 900));