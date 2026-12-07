
import type { Prescription } from "../types/admin";

export interface ExtractedOrder {
  customer: string;
  phone: string;
  product: string;
  prescription: Prescription;
}

export const sampleNote = `Nama: Andini Putri
WhatsApp: 081234567890
Produk: Samudra Round Gold
OD SPH: -1.50
OD CYL: -0.50
OD AXIS: 180
OD ADD:
OS SPH: -1.25
OS CYL: 0.00
OS AXIS:
OS ADD:
PD: 62`;

export function emptyPrescription(): Prescription {
  return {
    od: {
      sph: "",
      cyl: "",
      axis: "",
      add: "",
    },
    os: {
      sph: "",
      cyl: "",
      axis: "",
      add: "",
    },
    pd: "",
  };
}

export function extractPrescription(
  text: string
): ExtractedOrder {
  const values: Record<string, string> = {};

  const normalize = (value: string) =>
    value
      .replace(/^\uFEFF/, "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, " ");

  text.split(/\r?\n/).forEach((line) => {
    const separator = line.indexOf(":");

    if (separator === -1) return;

    const key = normalize(
      line.slice(0, separator)
    );

    const value = line
      .slice(separator + 1)
      .trim();

    values[key] = value;
  });

  const getValue = (...keys: string[]) => {
    for (const key of keys) {
      const value = values[normalize(key)];

      if (value) return value;
    }

    return "";
  };

  return {
    customer: getValue(
      "Nama",
      "Nama Pelanggan",
      "Customer",
      "Customer Name"
    ),

    phone: getValue(
      "WhatsApp",
      "Nomor WhatsApp",
      "No HP",
      "Telepon",
      "Phone"
    ),

    product: getValue(
      "Produk",
      "Nama Produk",
      "Frame",
      "Product"
    ),

    prescription: {
      od: {
        sph: getValue("OD SPH", "KANAN SPH"),
        cyl: getValue("OD CYL", "KANAN CYL"),
        axis: getValue("OD AXIS", "KANAN AXIS"),
        add: getValue("OD ADD", "KANAN ADD"),
      },

      os: {
        sph: getValue("OS SPH", "KIRI SPH"),
        cyl: getValue("OS CYL", "KIRI CYL"),
        axis: getValue("OS AXIS", "KIRI AXIS"),
        add: getValue("OS ADD", "KIRI ADD"),
      },

      pd: getValue(
        "PD",
        "Pupil Distance",
        "Pupillary Distance"
      ),
    },
  };
}

/* Parser CSV sederhana dengan dukungan
   delimiter koma, titik koma, dan tab. */

export function parseCSV(
  text: string
): string[][] {
  const cleanText = text.replace(/^\uFEFF/, "");

  const firstLine =
    cleanText.split(/\r?\n/)[0] || "";

  const delimiter = firstLine.includes(";")
    ? ";"
    : firstLine.includes("\t")
      ? "\t"
      : ",";

  const rows: string[][] = [];

  let row: string[] = [];
  let value = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];

    if (char === '"') {
      if (
        inQuotes &&
        cleanText[i + 1] === '"'
      ) {
        value += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (
      char === delimiter &&
      !inQuotes
    ) {
      row.push(value.trim());
      value = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !inQuotes
    ) {
      if (
        char === "\r" &&
        cleanText[i + 1] === "\n"
      ) {
        i++;
      }

      row.push(value.trim());

      if (row.some(Boolean)) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  if (inQuotes) {
    throw new Error(
      "Format tanda kutip CSV tidak valid."
    );
  }

  row.push(value.trim());

  if (row.some(Boolean)) {
    rows.push(row);
  }

  return rows;
}

export function csvToNotes(
  text: string
): string[] {
  const rows = parseCSV(text);

  if (rows.length < 2) {
    throw new Error(
      "File CSV tidak memiliki data pesanan."
    );
  }

  const headers = rows[0];

  return rows.slice(1).map((row) =>
    headers
      .map(
        (header, index) =>
          `${header}: ${row[index] || ""}`
      )
      .join("\n")
  );
}
