type Cell = string | number;

interface Report {
  filename: string;
  title: string;
  subtitle: string; // kosong = tanpa baris tanggal
  headers: string[];
  rows: Cell[][];
  sheetName?: string;
}

export async function exportOrdersExcel({ filename, title, subtitle, headers, rows, sheetName = "Pesanan" }: Report) {
  // Dimuat saat tombol diklik saja, supaya halaman tetap ringan.
  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet(sheetName, {
    pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  const heading = (text: string, size: number, bold: boolean) => {
    const row = sheet.addRow([text]);
    sheet.mergeCells(row.number, 1, row.number, headers.length);
    row.height = size * 1.8;
    row.getCell(1).font = { size, bold };
    row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
  };
  heading(title, 16, true);
  if (subtitle) heading(subtitle, 11, false);
  sheet.addRow([]);

  const line = { style: "thin" as const, color: { argb: "FFBFC8C7" } };
  [headers, ...rows].forEach((values, i) => {
    const row = sheet.addRow(values);
    row.height = 20;
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = { top: line, left: line, bottom: line, right: line };
      cell.alignment = { vertical: "middle", horizontal: i === 0 ? "center" : undefined };
      if (i === 0) {
        cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF186764" } };
      } else if (typeof cell.value === "number" && headers[Number(cell.col) - 1] === "Total") {
        cell.numFmt = '"Rp" #,##0';
      }
    });
  });

  // Lebar kolom mengikuti isi terpanjang.
  headers.forEach((header, i) => {
    const longest = Math.max(header.length, ...rows.map((r) => String(r[i] ?? "").length));
    sheet.getColumn(i + 1).width = Math.max(longest + 4, header === "Total" ? 16 : 6);
  });

  const blob = new Blob([await book.xlsx.writeBuffer()], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}