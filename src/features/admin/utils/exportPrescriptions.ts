export function downloadCSV(filename: string, rows: (string | number)[][]) {
  // Awalan ' mencegah isi sel dijalankan sebagai rumus oleh Excel.
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const blob = new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}