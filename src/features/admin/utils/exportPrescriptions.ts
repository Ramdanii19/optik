type CSVValue = string | number | null | undefined;

// ========================================
// FORMAT CELL CSV
// ========================================

function formatCSVCell(value: CSVValue): string {
  let text = String(value ?? "");

  // Mencegah CSV Formula Injection.
  const isNumeric =
    text.trim() !== "" &&
    Number.isFinite(Number(text));

  if (
    (/^[\s]*[=+\-@]/.test(text) && !isNumeric) ||
    /^[\t\r\n]/.test(text)
  ) {
    text = "'" + text;
  }

  // Escape tanda kutip.
  return `"${text.replace(/"/g, '""')}"`;
}

// ========================================
// DOWNLOAD CSV
// ========================================

export function downloadCSV(
  filename: string,
  rows: CSVValue[][]
): void {
  if (typeof window === "undefined") {
    return;
  }

  if (!rows.length) {
    alert("Tidak ada data untuk diekspor.");
    return;
  }

  const csv = rows
    .map((row) =>
      row.map(formatCSVCell).join(",")
    )
    .join("\r\n");

  // UTF-8 BOM agar karakter terbaca di Excel.
  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = filename.toLowerCase().endsWith(".csv")
    ? filename
    : `${filename}.csv`;

  link.style.display = "none";

  document.body.appendChild(link);

  link.click();

  link.remove();

  // Berikan waktu browser memulai unduhan.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}