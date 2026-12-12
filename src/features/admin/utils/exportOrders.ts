type Cell = string | number | null | undefined;

interface Report {
  filename: string;
  title: string;
  subtitle: string;
  headers: string[];
  rows: Cell[][];
  sheetName?: string;
}

// ========================================
// FORMAT NAMA WORKSHEET
// ========================================

function normalizeSheetName(name: string): string {
  return (
    name
      .replace(/[\\/:*?\[\]]/g, "")
      .trim()
      .slice(0, 31) || "Laporan"
  );
}

// ========================================
// FORMAT NAMA FILE
// ========================================

function normalizeFilename(filename: string): string {
  const name =
    filename
      .replace(/[<>:"/\\|?*]/g, "-")
      .trim() || "Laporan";

  return name.toLowerCase().endsWith(".xlsx")
    ? name
    : `${name}.xlsx`;
}

// ========================================
// EKSPOR LAPORAN EXCEL
// ========================================

export async function exportOrdersExcel({
  filename,
  title,
  subtitle,
  headers,
  rows,
  sheetName = "Pesanan",
}: Report): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  if (!headers.length) {
    throw new Error("Kolom laporan belum tersedia.");
  }

  if (!rows.length) {
    throw new Error("Tidak ada data untuk diekspor.");
  }

  // ExcelJS dimuat hanya ketika dibutuhkan.
  const { default: ExcelJS } = await import("exceljs");

  const book = new ExcelJS.Workbook();

  book.creator = "OPTIK ABC";
  book.company = "OPTIK ABC";
  book.created = new Date();
  book.modified = new Date();

  // ========================================
  // WORKSHEET
  // ========================================

  const sheet = book.addWorksheet(
    normalizeSheetName(sheetName),
    {
      pageSetup: {
        orientation: "landscape",
        paperSize: 9,
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,

        margins: {
          left: 0.3,
          right: 0.3,
          top: 0.5,
          bottom: 0.5,
          header: 0.2,
          footer: 0.2,
        },
      },
    }
  );

  // ========================================
  // WARNA LAPORAN
  // ========================================

  const colors = {
    primary: "FF0F4C4A",
    secondary: "FF186764",
    gold: "FFC99738",
    white: "FFFFFFFF",
    text: "FF1E293B",
    muted: "FF64748B",
    border: "FFD5DFDE",
    alternate: "FFF1F7F6",
  };

  // ========================================
  // JUDUL LAPORAN
  // ========================================

  const heading = (
    text: string,
    size: number,
    bold: boolean,
    color: string
  ) => {
    const row = sheet.addRow([text]);

    if (headers.length > 1) {
      sheet.mergeCells(
        row.number,
        1,
        row.number,
        headers.length
      );
    }

    row.height = size * 1.8;

    const cell = row.getCell(1);

    cell.font = {
      name: "Calibri",
      size,
      bold,
      color: { argb: color },
    };

    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };
  };

  heading(
    "OPTIK ABC",
    20,
    true,
    colors.primary
  );

  heading(
    title,
    16,
    true,
    colors.primary
  );

  if (subtitle.trim()) {
    heading(
      subtitle,
      11,
      false,
      colors.muted
    );
  }

  heading(
    `Diekspor pada ${new Date().toLocaleString("id-ID")}`,
    10,
    false,
    colors.muted
  );

  sheet.addRow([]);

  // ========================================
  // BORDER TABEL
  // ========================================

  const line = {
    style: "thin" as const,
    color: {
      argb: colors.border,
    },
  };

  // ========================================
  // HEADER TABEL
  // ========================================

  const headerRow = sheet.addRow(headers);

  headerRow.height = 30;

  const headerRowNumber = headerRow.number;

  headerRow.eachCell(
    { includeEmpty: true },
    (cell) => {
      cell.font = {
        name: "Calibri",
        size: 11,
        bold: true,
        color: {
          argb: colors.white,
        },
      };

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: colors.primary,
        },
      };

      cell.alignment = {
        horizontal: "center",
        vertical: "middle",
        wrapText: true,
      };

      cell.border = {
        top: line,
        left: line,
        bottom: line,
        right: line,
      };
    }
  );

  // ========================================
  // IDENTIFIKASI JENIS KOLOM
  // ========================================

  const isCurrencyColumn = (header: string) =>
    /^(total|total tagihan|total harga|harga|harga frame|harga lensa|subtotal|ongkir|pendapatan|nominal)$/i.test(
      header.trim()
    );

  const isTextColumn = (header: string) =>
    /nota|whatsapp|telepon|nomor hp|no\.?\s*hp|kode|^id$/i.test(
      header
    );

  const isPrescriptionColumn = (header: string) =>
    /\b(SPH|CYL|AXIS|ADD|PD)\b/i.test(header);

  // ========================================
  // ISI DATA
  // ========================================

  rows.forEach((values, index) => {
    const normalized = headers.map(
      (_, columnIndex) =>
        values[columnIndex] ?? "-"
    );

    const row = sheet.addRow(normalized);

    row.height = 23;

    headers.forEach((header, columnIndex) => {
      const cell = row.getCell(columnIndex + 1);

      cell.font = {
        name: "Calibri",
        size: 11,
        color: {
          argb: colors.text,
        },
      };

      cell.border = {
        top: line,
        left: line,
        bottom: line,
        right: line,
      };

      cell.alignment = {
        vertical: "middle",
        wrapText: true,
      };

      // Warna baris selang-seling.
      if (index % 2 === 1) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: colors.alternate,
          },
        };
      }

      // Nomor urut.
      if (/^no\.?$/i.test(header.trim())) {
        cell.alignment = {
          horizontal: "center",
          vertical: "middle",
        };
      }

      // Nomor nota dan WhatsApp sebagai teks.
      if (isTextColumn(header)) {
        cell.value = String(cell.value ?? "-");
        cell.numFmt = "@";
      }

      // Format mata uang.
      if (
        isCurrencyColumn(header) &&
        typeof cell.value === "number"
      ) {
        cell.numFmt = '"Rp" #,##0';

        cell.alignment = {
          horizontal: "right",
          vertical: "middle",
        };
      }

      // Format ukuran resep.
      if (isPrescriptionColumn(header)) {
        cell.alignment = {
          horizontal: "center",
          vertical: "middle",
          wrapText: true,
        };

        if (
          typeof cell.value === "number" &&
          /\b(SPH|CYL|ADD)\b/i.test(header)
        ) {
          cell.numFmt = "0.00";
        }
      }
    });
  });

  // ========================================
  // LEBAR KOLOM OTOMATIS
  // ========================================

  headers.forEach((header, index) => {
    let longest = header.length;

    for (const row of rows) {
      const value = String(row[index] ?? "");

      const length = Math.max(
        ...value.split(/\r?\n/).map(
          (line) => line.length
        )
      );

      longest = Math.max(longest, length);
    }

    let width = Math.min(
      Math.max(longest + 4, 10),
      45
    );

    if (/^no\.?$/i.test(header.trim())) {
      width = 7;
    }

    if (isCurrencyColumn(header)) {
      width = Math.max(width, 18);
    }

    if (isTextColumn(header)) {
      width = Math.max(width, 20);
    }

    if (isPrescriptionColumn(header)) {
      width = Math.max(width, 13);
    }

    sheet.getColumn(index + 1).width = width;
  });

  // ========================================
  // TINGGI BARIS MENYESUAIKAN ISI
  // ========================================

  rows.forEach((values, index) => {
    let maxLines = 1;

    headers.forEach((_, columnIndex) => {
      const width =
        sheet.getColumn(columnIndex + 1).width ?? 15;

      const value = String(
        values[columnIndex] ?? "-"
      );

      const lines = value
        .split(/\r?\n/)
        .reduce(
          (total, line) =>
            total +
            Math.max(
              1,
              Math.ceil(
                line.length / Math.max(width - 3, 1)
              )
            ),
          0
        );

      maxLines = Math.max(maxLines, lines);
    });

    const row = sheet.getRow(
      headerRowNumber + index + 1
    );

    row.height = Math.min(
      Math.max(23, maxLines * 16 + 6),
      409
    );
  });

  // ========================================
  // FILTER DATA
  // ========================================

  sheet.autoFilter = {
    from: {
      row: headerRowNumber,
      column: 1,
    },

    to: {
      row: headerRowNumber + rows.length,
      column: headers.length,
    },
  };

  // ========================================
  // FREEZE HEADER
  // ========================================

  sheet.views = [
    {
      state: "frozen",
      ySplit: headerRowNumber,
      showGridLines: false,
    },
  ];

  // Header tabel diulang ketika dicetak.
  sheet.pageSetup.printTitlesRow =
    `${headerRowNumber}:${headerRowNumber}`;

  // ========================================
  // RINGKASAN LAPORAN
  // ========================================

  sheet.addRow([]);

  const summaryRow = sheet.addRow([
    `Total data: ${rows.length} baris`,
  ]);

  if (headers.length > 1) {
    sheet.mergeCells(
      summaryRow.number,
      1,
      summaryRow.number,
      headers.length
    );
  }

  summaryRow.height = 24;

  summaryRow.getCell(1).font = {
    name: "Calibri",
    size: 11,
    bold: true,
    color: {
      argb: colors.primary,
    },
  };

  summaryRow.getCell(1).alignment = {
    vertical: "middle",
    horizontal: "left",
  };

  // ========================================
  // FOOTER CETAK
  // ========================================

  sheet.headerFooter.oddFooter =
    "&LOPTIK ABC&C&P / &N&R&D";

  // ========================================
  // GENERATE FILE EXCEL
  // ========================================

  const buffer = await book.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = normalizeFilename(filename);
  link.style.display = "none";

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}