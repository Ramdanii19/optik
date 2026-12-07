
import type { AdminOrder } from "../types/admin";

export function printSPK(order: AdminOrder): boolean {
  if (
    order.validation !== "Valid" ||
    !order.prescription
  ) {
    return false;
  }

  const printWindow = window.open(
    "",
    "_blank",
    "width=900,height=800"
  );

  if (!printWindow) {
    return false;
  }

  const escapeHTML = (value: unknown) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const rx = order.prescription;

  const formatValue = (value: string) =>
    escapeHTML(value || "—");

  const date = new Date().toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const html = `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />

        <title>
          SPK-${escapeHTML(order.id)}
        </title>

        <style>
          @page {
            size: A4;
            margin: 18mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            font-family: Arial, sans-serif;
            color: #1e293b;
            font-size: 13px;
            line-height: 1.6;
          }

          .document {
            max-width: 800px;
            margin: 0 auto;
            padding: 24px;
          }

          .header {
            text-align: center;
            padding-bottom: 20px;
            border-bottom: 3px solid #0F4C4A;
          }

          .brand {
            color: #0F4C4A;
            font-size: 30px;
            font-weight: bold;
            letter-spacing: 2px;
          }

          .subtitle {
            color: #64748b;
            font-size: 12px;
          }

          h1 {
            margin: 24px 0 4px;
            text-align: center;
            font-size: 21px;
          }

          h2 {
            font-size: 14px;
            color: #0F4C4A;
            margin: 25px 0 10px;
          }

          .number {
            text-align: center;
            color: #64748b;
          }

          .info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            padding: 16px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
          }

          .label {
            font-size: 11px;
            color: #64748b;
          }

          .value {
            font-weight: bold;
            overflow-wrap: anywhere;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th, td {
            border: 1px solid #cbd5e1;
            padding: 12px;
            text-align: center;
          }

          th {
            background: #EAF3F1;
            color: #0F4C4A;
          }

          .pd {
            margin-top: 12px;
            font-weight: bold;
          }

          .checklist td {
            text-align: left;
          }

          .checklist td:first-child {
            text-align: center;
            width: 40px;
          }

          .square {
            display: inline-block;
            width: 14px;
            height: 14px;
            border: 1px solid #475569;
          }

          .notes {
            min-height: 65px;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 12px;
          }

          .signatures {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin-top: 30px;
            text-align: center;
            break-inside: avoid;
          }

          .signature-space {
            height: 60px;
          }

          .footer {
            border-top: 1px solid #cbd5e1;
            margin-top: 25px;
            padding-top: 12px;
            text-align: center;
            color: #64748b;
            font-size: 10px;
          }

          .warning {
            margin-top: 15px;
            padding: 10px;
            border: 1px solid #cbd5e1;
            font-size: 11px;
          }

          .print-button {
            display: block;
            margin: 20px auto;
            padding: 12px 24px;
            border: 0;
            border-radius: 8px;
            background: #0F4C4A;
            color: white;
            cursor: pointer;
          }

          @media print {
            .print-button {
              display: none;
            }

            .document {
              padding: 0;
            }

            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>

      <body>
        <main class="document">

          <header class="header">
            <div class="brand">OPTIK ABC</div>

            <div class="subtitle">
              Sistem Pengelolaan Pesanan dan Resep Kacamata
            </div>
          </header>

          <h1>SURAT PERINTAH KERJA</h1>

          <div class="number">
            Nomor: SPK-${escapeHTML(order.id)}
          </div>

          <h2>1. Informasi Pesanan</h2>

          <div class="info">

            <div>
              <div class="label">Nomor Pesanan</div>
              <div class="value">
                ${escapeHTML(order.id)}
              </div>
            </div>

            <div>
              <div class="label">Tanggal SPK</div>
              <div class="value">
                ${escapeHTML(date)}
              </div>
            </div>

            <div>
              <div class="label">Nama Pelanggan</div>
              <div class="value">
                ${escapeHTML(order.customer)}
              </div>
            </div>

            <div>
              <div class="label">Nomor WhatsApp</div>
              <div class="value">
                ${escapeHTML(order.phone || "—")}
              </div>
            </div>

            <div>
              <div class="label">Produk / Frame / Lensa</div>
              <div class="value">
                ${escapeHTML(order.product)}
              </div>
            </div>

            <div>
              <div class="label">Status Validasi</div>
              <div class="value">Valid</div>
            </div>

          </div>

          <h2>2. Data Resep Kacamata</h2>

          <table>
            <thead>
              <tr>
                <th>Mata</th>
                <th>SPH</th>
                <th>CYL</th>
                <th>AXIS</th>
                <th>ADD</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>OD (Kanan)</td>
                <td>${formatValue(rx.od.sph)}</td>
                <td>${formatValue(rx.od.cyl)}</td>
                <td>${formatValue(rx.od.axis)}</td>
                <td>${formatValue(rx.od.add)}</td>
              </tr>

              <tr>
                <td>OS (Kiri)</td>
                <td>${formatValue(rx.os.sph)}</td>
                <td>${formatValue(rx.os.cyl)}</td>
                <td>${formatValue(rx.os.axis)}</td>
                <td>${formatValue(rx.os.add)}</td>
              </tr>
            </tbody>
          </table>

          <div class="pd">
            Pupillary Distance (PD):
            ${formatValue(rx.pd)} mm
          </div>

          <h2>3. Checklist Pengerjaan</h2>

          <table class="checklist">
            <tbody>
              ${[
                "Pemeriksaan resep dan kesesuaian lensa",
                "Pemeriksaan kondisi frame",
                "Pemotongan lensa",
                "Pemasangan lensa ke frame",
                "Quality control",
                "Pembersihan dan pengemasan",
              ]
                .map(
                  (item) => `
                    <tr>
                      <td>
                        <span class="square"></span>
                      </td>
                      <td>${escapeHTML(item)}</td>
                    </tr>
                  `
                )
                .join("")}
            </tbody>
          </table>

          <h2>4. Catatan Petugas Laboratorium</h2>

          <div class="notes"></div>

          <div class="signatures">
            <div>
              Admin
              <div class="signature-space"></div>
              (................................)
            </div>

            <div>
              Petugas Laboratorium
              <div class="signature-space"></div>
              (................................)
            </div>
          </div>

          <div class="warning">
            Dokumen simulasi frontend.
            Belum digunakan sebagai surat perintah kerja resmi.
            Resep harus diperiksa oleh petugas yang berwenang.
          </div>

          <footer class="footer">
            Optik ABC — Dokumen Pengerjaan Kacamata
            <br />
            Dicetak pada ${escapeHTML(date)}
          </footer>

          <button
            class="print-button"
            onclick="window.print()"
          >
            Cetak / Simpan PDF
          </button>

        </main>
      </body>
    </html>
  `;

  printWindow.opener = null;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  printWindow.focus();

  return true;
}
