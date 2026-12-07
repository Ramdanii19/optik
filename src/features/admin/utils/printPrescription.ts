
import type { AdminOrder } from "../types/admin";

export function printPrescription(
  order: AdminOrder
): boolean {
  if (
    order.validation !== "Valid" ||
    !order.prescription
  ) {
    return false;
  }

  const printWindow = window.open(
    "",
    "_blank",
    "width=850,height=750"
  );

  if (!printWindow) return false;

  const escapeHTML = (value: unknown) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const rx = order.prescription;

  const format = (value: string) =>
    escapeHTML(value || "—");

  const printDate =
    new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const html = `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />

        <title>
          Resep-${escapeHTML(order.id)}
        </title>

        <style>
          @page {
            size: A4;
            margin: 20mm;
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
            max-width: 760px;
            margin: 0 auto;
            padding: 24px;
          }

          .header {
            text-align: center;
            padding-bottom: 20px;
            border-bottom: 3px solid #0F4C4A;
          }

          .brand {
            font-size: 30px;
            font-weight: bold;
            color: #0F4C4A;
            letter-spacing: 2px;
          }

          .subtitle {
            color: #64748b;
            font-size: 12px;
          }

          h1 {
            font-size: 22px;
            text-align: center;
            margin: 25px 0 5px;
          }

          .number {
            text-align: center;
            color: #64748b;
          }

          h2 {
            font-size: 15px;
            color: #0F4C4A;
            margin-top: 25px;
          }

          .info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 18px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 18px;
          }

          .label {
            color: #64748b;
            font-size: 11px;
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
            padding: 14px;
            text-align: center;
          }

          th {
            background: #EAF3F1;
            color: #0F4C4A;
          }

          .pd {
            margin-top: 15px;
            padding: 14px;
            background: #EAF3F1;
            border-radius: 6px;
            font-weight: bold;
          }

          .description {
            margin-top: 20px;
            color: #64748b;
            font-size: 11px;
          }

          .signature {
            margin-top: 35px;
            margin-left: auto;
            width: 200px;
            text-align: center;
            break-inside: avoid;
          }

          .signature-space {
            height: 70px;
          }

          .footer {
            margin-top: 30px;
            padding-top: 12px;
            border-top: 1px solid #cbd5e1;
            text-align: center;
            color: #64748b;
            font-size: 11px;
          }

          button {
            display: block;
            margin: 25px auto;
            padding: 12px 24px;
            border: 0;
            border-radius: 8px;
            background: #0F4C4A;
            color: white;
            cursor: pointer;
          }

          @media print {
            button {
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
              Sistem Pengelolaan Resep Kacamata
            </div>
          </header>

          <h1>SALINAN DATA RESEP KACAMATA</h1>

          <div class="number">
            Nomor: RX-${escapeHTML(order.id)}
          </div>

          <h2>Informasi Pelanggan</h2>

          <div class="info">
            <div>
              <div class="label">
                Nama Pelanggan
              </div>

              <div class="value">
                ${escapeHTML(order.customer)}
              </div>
            </div>

            <div>
              <div class="label">
                Nomor WhatsApp
              </div>

              <div class="value">
                ${escapeHTML(order.phone || "—")}
              </div>
            </div>

            <div>
              <div class="label">
                Nomor Pesanan
              </div>

              <div class="value">
                ${escapeHTML(order.id)}
              </div>
            </div>

            <div>
              <div class="label">
                Tanggal Pesanan
              </div>

              <div class="value">
                ${escapeHTML(order.date)}
              </div>
            </div>

            <div>
              <div class="label">
                Produk
              </div>

              <div class="value">
                ${escapeHTML(order.product)}
              </div>
            </div>

            <div>
              <div class="label">
                Status Validasi Data
              </div>

              <div class="value">
                Valid
              </div>
            </div>
          </div>

          <h2>Data Resep Kacamata</h2>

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
                <td>${format(rx.od.sph)}</td>
                <td>${format(rx.od.cyl)}</td>
                <td>${format(rx.od.axis)}</td>
                <td>${format(rx.od.add)}</td>
              </tr>

              <tr>
                <td>OS (Kiri)</td>
                <td>${format(rx.os.sph)}</td>
                <td>${format(rx.os.cyl)}</td>
                <td>${format(rx.os.axis)}</td>
                <td>${format(rx.os.add)}</td>
              </tr>
            </tbody>
          </table>

          <div class="pd">
            Pupillary Distance (PD):
            ${format(rx.pd)} mm
          </div>

          <div class="description">
            OD: Mata kanan |
            OS: Mata kiri |
            SPH: Sphere |
            CYL: Cylinder |
            AXIS: Sumbu silinder |
            ADD: Addition |
            PD: Jarak antarpupil.
          </div>

          <div class="description">
            Dokumen simulasi frontend.
            Merupakan salinan data pesanan yang
            telah dikonfirmasi oleh admin,
            bukan hasil pemeriksaan mata baru
            atau pengganti resep resmi tenaga kesehatan.
          </div>

          <div class="signature">
            ${escapeHTML(printDate)}
            <br />
            Admin Optik

            <div class="signature-space"></div>

            (................................)
          </div>

          <footer class="footer">
            Optik ABC — Salinan Data Resep Pelanggan
          </footer>

          <button onclick="window.print()">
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
