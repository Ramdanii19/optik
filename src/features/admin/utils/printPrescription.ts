import type { Customer, Order, Rx } from "../types/admin";
import type { Settings } from "../types/settings";
import { formatDate } from "./customerUtils";
import { esc, printHTML } from "./printSPK";

// ========================================
// FORMAT NILAI RESEP
// ========================================

function formatValue(
  value: string | null | undefined
): string {
  const text = value?.trim();
  return text ? esc(text) : "-";
}

// ========================================
// HITUNG TOTAL PD
// ========================================

function getTotalPD(rx: Rx): string {
  if (rx.pdMode === "total") {
    const total = rx.pdTotal?.trim();

    if (
      total &&
      Number.isFinite(Number(total)) &&
      Number(total) > 0
    ) {
      return `${Number(total)} mm`;
    }

    return "-";
  }

  const right = rx.od.pd.trim();
  const left = rx.os.pd.trim();

  if (
    !right ||
    !left ||
    !Number.isFinite(Number(right)) ||
    !Number.isFinite(Number(left)) ||
    Number(right) <= 0 ||
    Number(left) <= 0
  ) {
    return "-";
  }

  return `${Number(right) + Number(left)} mm`;
}

// ========================================
// TABEL UKURAN LENSA
// ========================================

function prescriptionTableHTML(rx: Rx): string {
  const totalOnly = rx.pdMode === "total";

  return `
    <table class="rx-table">
      <thead>
        <tr>
          <th>Mata</th>
          <th>SPH</th>
          <th>CYL</th>
          <th>AXIS</th>
          <th>ADD</th>
          <th>PD (mm)</th>
        </tr>
      </thead>

      <tbody>
        <tr>
          <td><b>OD (Kanan)</b></td>
          <td>${formatValue(rx.od.sph)}</td>
          <td>${formatValue(rx.od.cyl)}</td>
          <td>${formatValue(rx.od.axis)}</td>
          <td>${formatValue(rx.od.add)}</td>
          <td>
            ${totalOnly ? "-" : formatValue(rx.od.pd)}
          </td>
        </tr>

        <tr>
          <td><b>OS (Kiri)</b></td>
          <td>${formatValue(rx.os.sph)}</td>
          <td>${formatValue(rx.os.cyl)}</td>
          <td>${formatValue(rx.os.axis)}</td>
          <td>${formatValue(rx.os.add)}</td>
          <td>
            ${totalOnly ? "-" : formatValue(rx.os.pd)}
          </td>
        </tr>
      </tbody>
    </table>

    <div class="pd-summary">
      <b>Total PD: ${esc(getTotalPD(rx))}</b>

      <span>
        ${
          totalOnly
            ? "Pengukuran PD total"
            : "Pengukuran PD kanan dan kiri"
        }
      </span>
    </div>
  `;
}

// ========================================
// CETAK SALINAN RESEP
// ========================================

export function printPrescription(
  order: Order,
  customer: Customer,
  settings: Settings
) {
  if (!order.rx) return;

  const p = settings.profile;

  const source =
    order.prescriptionSource === "OCR"
      ? "Gen AI OCR"
      : order.prescriptionSource === "MANUAL"
        ? "Input Manual"
        : "Tidak tersedia";

  const stamp = settings.showStamp
    ? `
      <div class="stamp">
        <b>${esc(p.name)}</b>
        <br>
        Izin: ${esc(p.license || "-")}
        <br>
        ${esc(p.branch || "-")}
      </div>
    `
    : "";

  const notes = order.note?.trim()
    ? `
      <div class="notes">
        <b>Catatan</b>
        <p>${esc(order.note)}</p>
      </div>
    `
    : "";

  printHTML(
    "Salinan Resep Kacamata",
    `
      <style>
        @page {
          size: A4 portrait;
          margin: 12mm 14mm;
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: white;
        }

        .prescription-document,
        .prescription-document * {
          box-sizing: border-box;
        }

        .prescription-document {
          width: 100%;
          max-width: 182mm;
          margin: 0 auto;
          font-family: Arial, sans-serif;
          font-size: 11px;
          line-height: 1.4;
          color: #1e293b;
          overflow-wrap: anywhere;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }

        /* HEADER OPTIK */

        .prescription-header {
          text-align: center;
          padding-bottom: 12px;
          border-bottom: 2px solid #0f4c4a;
        }

        .prescription-header h2 {
          margin: 0 0 4px;
          color: #0f4c4a;
          font-size: 22px;
          letter-spacing: 0.7px;
        }

        .prescription-header p {
          margin: 2px 0;
          font-size: 10px;
          color: #475569;
        }

        /* JUDUL DOKUMEN */

        .document-title {
          text-align: center;
          margin: 16px 0;
          font-size: 15px;
          color: #0f4c4a;
          font-weight: bold;
        }

        /* DATA PELANGGAN */

        .customer-info {
          width: 100%;
          border-collapse: collapse;
          margin: 0 0 14px;
        }

        .customer-info td {
          padding: 4px 5px;
          border: none;
          background: transparent;
          vertical-align: top;
          text-align: left;
          font-size: 11px;
        }

        .customer-info td:first-child {
          width: 135px;
          color: #475569;
        }

        /* UKURAN LENSA */

        .section-title {
          margin: 12px 0 8px;
          font-size: 12px;
          color: #0f4c4a;
        }

        .rx-table {
          width: 100%;
          border-collapse: collapse;
          margin: 0;
        }

        .rx-table th {
          background: #0f4c4a;
          color: white;
          padding: 8px 6px;
          border: 1px solid #cbd5e1;
          text-align: center;
          font-size: 11px;
        }

        .rx-table td {
          padding: 9px 6px;
          border: 1px solid #cbd5e1;
          text-align: center;
          font-size: 11px;
        }

        .rx-table tbody tr:nth-child(even) {
          background: #f8fafc;
        }

        /* TOTAL PD */

        .pd-summary {
          margin-top: 8px;
          padding: 9px 12px;
          background: #f1f5f9;
          border-radius: 5px;
          font-size: 11px;
        }

        .pd-summary span {
          margin-left: 12px;
          font-size: 10px;
          color: #64748b;
        }

        /* INFORMASI PRODUK */

        .product-info {
          margin-top: 14px;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
        }

        .product-info p {
          margin: 4px 0;
          font-size: 11px;
        }

        /* CATATAN */

        .notes {
          margin-top: 10px;
          padding: 9px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
        }

        .notes p {
          margin: 4px 0 0;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        /* STEMPEL DAN TANDA TANGAN */

        .approval-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-top: 20px;
        }

        .stamp {
          display: inline-block;
          border: 1.5px solid #0f4c4a;
          color: #0f4c4a;
          border-radius: 8px;
          padding: 9px 12px;
          text-align: center;
          font-size: 10px;
          line-height: 1.5;
        }

        .signature {
          margin-left: auto;
          width: 155px;
          text-align: center;
          font-size: 11px;
        }

        .signature-space {
          height: 35px;
        }

        .signature-line {
          border-top: 1px solid #334155;
          padding-top: 4px;
          font-size: 10px;
        }

        /* FOOTER */

        .document-footer {
          margin-top: 16px;
          padding-top: 8px;
          border-top: 1px solid #cbd5e1;
          text-align: center;
          font-size: 9px;
          line-height: 1.5;
          color: #64748b;
        }

        @media print {
          .prescription-header,
          .customer-info,
          .rx-table,
          .pd-summary,
          .product-info,
          .approval-section,
          .document-footer {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      </style>

      <div class="prescription-document">

        <!-- HEADER OPTIK -->

        <div class="prescription-header">
          <h2>${esc(p.name)}</h2>
          <p>PRESCRIPTION EYEWEAR</p>
          <p>${esc(p.address || "-")}</p>
          <p>Telp / WhatsApp: ${esc(p.phone || "-")}</p>
        </div>

        <!-- JUDUL -->

        <h3 class="document-title">
          SALINAN RESEP KACAMATA
        </h3>

        <!-- DATA PELANGGAN -->

        <table class="customer-info">
          <tr>
            <td>Nama Pelanggan</td>
            <td>: <b>${esc(customer.name)}</b></td>
          </tr>

          <tr>
            <td>Nomor WhatsApp</td>
            <td>: ${esc(customer.phone || "-")}</td>
          </tr>

          <tr>
            <td>Nomor Nota</td>
            <td>: ${esc(order.id)}</td>
          </tr>

          <tr>
            <td>Tanggal Pencatatan</td>
            <td>: ${esc(formatDate(order.createdAt))}</td>
          </tr>

          <tr>
            <td>Dokter / Klinik</td>
            <td>: ${esc(order.doctor || "-")}</td>
          </tr>

          <tr>
            <td>Sumber Data Resep</td>
            <td>: ${esc(source)}</td>
          </tr>
        </table>

        <!-- UKURAN LENSA -->

        <h4 class="section-title">
          Ukuran Lensa Kacamata
        </h4>

        ${prescriptionTableHTML(order.rx)}

        <!-- INFORMASI PRODUK -->

        <div class="product-info">
          <b>Informasi Produk</b>

          <p>
            Model Frame:
            ${esc(order.frame || "-")}
          </p>

          <p>
            Jenis Lensa:
            ${esc(order.lens || "-")}
          </p>
        </div>

        <!-- CATATAN -->

        ${notes}

        <!-- STEMPEL DAN TANDA TANGAN -->

        <div class="approval-section">

          ${stamp}

          <div class="signature">
            <b>Petugas Optik</b>

            <div class="signature-space"></div>

            <div class="signature-line">
              Nama & Tanda Tangan
            </div>
          </div>

        </div>

        <!-- FOOTER -->

        <div class="document-footer">
          Dokumen ini merupakan salinan data resep
          yang tercatat pada sistem ${esc(p.name)}.

          <br>

          Bukan pengganti resep asli atau hasil
          pemeriksaan mata oleh tenaga profesional.

          <br>

          Lakukan pemeriksaan mata kembali sesuai
          kebutuhan dan anjuran tenaga profesional.
        </div>

      </div>
    `
  );
}