
import type {
  Customer,
  Order,
  Rx,
} from "../types/admin";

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
// FORMAT UKURAN FRAME
// ========================================

function formatFrameSize(
  value: number | null | undefined
): string {
  if (
    value == null ||
    !Number.isFinite(value) ||
    value <= 0
  ) {
    return "-";
  }

  return `${value} mm`;
}

function formatFrameType(
  value: string | null | undefined
): string {
  switch (value) {
    case "full_rim":
      return "Full Rim";

    case "semi_rimless":
      return "Semi Rimless";

    case "rimless":
      return "Rimless";

    default:
      return value?.trim() || "-";
  }
}

function getFrameLabel(order: Order): string {
  if (order.frame?.trim()) {
    return order.frame;
  }

  return order.type === "lensa"
    ? "Tanpa Frame Katalog"
    : "Frame belum tersedia";
}

function isWithoutCatalogFrame(
  order: Order
): boolean {
  return (
    order.type === "lensa" &&
    !order.frameId &&
    !order.frame?.trim()
  );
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
// STATUS PESANAN
// ========================================

const STATUS_LABELS: Record<
  Order["status"],
  string
> = {
  "menunggu-pembayaran": "Menunggu Pembayaran",
  "perlu-dicek": "Perlu Dicek",
  revisi: "Butuh Revisi",
  "sedang-dibuat": "Sedang Dibuat",
  siap: "Siap Diambil",
  dikirim: "Dikirim",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

// ========================================
// TABEL UKURAN LENSA
// ========================================

function prescriptionTableHTML(
  rx: Rx
): string {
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
            ${
              totalOnly
                ? "-"
                : formatValue(rx.od.pd)
            }
          </td>
        </tr>

        <tr>
          <td><b>OS (Kiri)</b></td>
          <td>${formatValue(rx.os.sph)}</td>
          <td>${formatValue(rx.os.cyl)}</td>
          <td>${formatValue(rx.os.axis)}</td>
          <td>${formatValue(rx.os.add)}</td>

          <td>
            ${
              totalOnly
                ? "-"
                : formatValue(rx.os.pd)
            }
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
// TABEL SPESIFIKASI FRAME
// ========================================

function frameSpecificationsHTML(
  order: Order
): string {
  const specifications = [
    {
      label: "Lebar Frame",
      value: formatFrameSize(
        order.frameSize?.width
      ),
    },
    {
      label: "Lebar Bridge",
      value: formatFrameSize(
        order.frameSize?.bridge
      ),
    },
    {
      label: "Tinggi Frame",
      value: formatFrameSize(
        order.frameSize?.height
      ),
    },
    {
      label: "Diameter Lensa",
      value: formatFrameSize(
        order.frameSize?.lensDiameter
      ),
    },
    {
      label: "Jenis Frame",
      value: formatFrameType(
        order.frameSize?.type
      ),
    },
  ];

  const hasSpecifications =
    specifications.some(
      (item) => item.value !== "-"
    );

  return `
    <h4 class="section-title">
      Spesifikasi Frame
    </h4>

    <table class="frame-table">
      <thead>
        <tr>
          ${specifications
            .map(
              (item) =>
                `<th>${esc(item.label)}</th>`
            )
            .join("")}
        </tr>
      </thead>

      <tbody>
        <tr>
          ${specifications
            .map(
              (item) =>
                `<td>${esc(item.value)}</td>`
            )
            .join("")}
        </tr>
      </tbody>
    </table>

    ${
      !hasSpecifications
        ? `
          <p class="small-note">
            Spesifikasi ukuran frame belum
            tersedia pada arsip pesanan.
          </p>
        `
        : ""
    }

    ${
      isWithoutCatalogFrame(order)
        ? `
          <div class="frame-notice">
            <b>Keterangan Frame:</b>
            Pesanan tidak menggunakan frame katalog.
            Apabila menggunakan frame milik pelanggan,
            ukuran dan kondisi frame perlu dikonfirmasi
            sebelum pemasangan lensa.
          </div>
        `
        : ""
    }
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
  if (!order.rx) {
    alert("Data resep belum tersedia.");
    return;
  }

  const p = settings.profile;

  const source =
    order.prescriptionSource === "OCR"
      ? "Gen AI OCR"
      : order.prescriptionSource === "MANUAL"
        ? "Input Manual"
        : "Tidak tersedia";

  const status =
    STATUS_LABELS[order.status] ??
    order.status;

  const needsValidation =
    order.status === "perlu-dicek" ||
    order.status === "revisi";

  // ========================================
  // STEMPEL OPTIK
  // ========================================

  const stamp =
    settings.showStamp && !needsValidation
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

  // ========================================
  // CATATAN PELANGGAN
  // ========================================

  const customerNote =
    order.customerNote?.trim();

  const notes = customerNote
    ? `
      <div class="notes">
        <b>Catatan Pelanggan</b>

        <p>${esc(customerNote)}</p>
      </div>
    `
    : "";

  // ========================================
  // PERINGATAN VALIDASI
  // ========================================

  const validationNotice = needsValidation
    ? `
      <div class="validation-notice">
        <b>RESEP BELUM TERVALIDASI</b>

        <p>
          Data resep ini masih memerlukan
          pemeriksaan atau revisi.
          Tidak boleh digunakan sebagai ukuran
          final sebelum dikonfirmasi.
        </p>
      </div>
    `
    : "";

  // ========================================
  // DOKUMEN CETAK
  // ========================================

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
          padding-bottom: 9px;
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
          margin: 12px 0;
          font-size: 15px;
          color: #0f4c4a;
          font-weight: bold;
        }

        /* DATA PELANGGAN */

        .customer-info {
          width: 100%;
          border-collapse: collapse;
          margin: 0 0 10px;
        }

        .customer-info td {
          padding: 3px 5px;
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

        /* JUDUL BAGIAN */

        .section-title {
          margin: 10px 0 6px;
          font-size: 12px;
          color: #0f4c4a;
        }

        /* UKURAN LENSA */

        .rx-table {
          width: 100%;
          border-collapse: collapse;
          margin: 0;
        }

        .rx-table th {
          background: #0f4c4a;
          color: white;
          padding: 7px 5px;
          border: 1px solid #cbd5e1;
          text-align: center;
          font-size: 10px;
        }

        .rx-table td {
          padding: 7px 5px;
          border: 1px solid #cbd5e1;
          text-align: center;
          font-size: 11px;
        }

        .rx-table tbody tr:nth-child(even) {
          background: #f8fafc;
        }

        /* TOTAL PD */

        .pd-summary {
          margin-top: 6px;
          padding: 7px 10px;
          background: #f1f5f9;
          border-radius: 5px;
          font-size: 11px;
        }

        .pd-summary span {
          margin-left: 10px;
          font-size: 9px;
          color: #64748b;
        }

        /* INFORMASI PRODUK */

        .product-info {
          margin-top: 10px;
          padding: 8px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
        }

        .product-info > b {
          color: #0f4c4a;
        }

        .product-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 6px;
        }

        .product-item {
          min-width: 0;
          padding: 7px 9px;
          background: #f8fafc;
          border-radius: 5px;
        }

        .product-item span {
          display: block;
          margin-bottom: 3px;
          color: #64748b;
          font-size: 9px;
        }

        .product-item b {
          font-size: 11px;
        }

        /* SPESIFIKASI FRAME */

        .frame-table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          margin: 0;
        }

        .frame-table th {
          background: #e8f3f0;
          color: #0f4c4a;
          border: 1px solid #cbd5e1;
          padding: 6px 3px;
          font-size: 9px;
          text-align: center;
        }

        .frame-table td {
          border: 1px solid #cbd5e1;
          padding: 7px 3px;
          font-size: 10px;
          font-weight: bold;
          text-align: center;
        }

        .small-note {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 9px;
        }

        .frame-notice {
          margin-top: 6px;
          padding: 7px 9px;
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 5px;
          color: #92400e;
          font-size: 9px;
          line-height: 1.5;
        }

        /* PERINGATAN VALIDASI */

        .validation-notice {
          margin-bottom: 10px;
          padding: 8px 10px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 5px;
          color: #991b1b;
          font-size: 10px;
        }

        .validation-notice p {
          margin: 3px 0 0;
        }

        /* CATATAN */

        .notes {
          margin-top: 8px;
          padding: 7px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
        }

        .notes b {
          color: #0f4c4a;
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
          margin-top: 15px;
        }

        .stamp {
          display: inline-block;
          border: 1.5px solid #0f4c4a;
          color: #0f4c4a;
          border-radius: 8px;
          padding: 7px 10px;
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
          height: 32px;
        }

        .signature-line {
          border-top: 1px solid #334155;
          padding-top: 4px;
          font-size: 10px;
        }

        /* FOOTER */

        .document-footer {
          margin-top: 12px;
          padding-top: 6px;
          border-top: 1px solid #cbd5e1;
          text-align: center;
          font-size: 9px;
          line-height: 1.5;
          color: #64748b;
        }

        /* PENGATURAN CETAK */

        @media screen {
          .prescription-document {
            padding: 20px;
          }
        }

        @media print {
          .prescription-document {
            padding: 0;
          }

          .prescription-header,
          .customer-info,
          .rx-table,
          .pd-summary,
          .product-info,
          .frame-table,
          .frame-notice,
          .validation-notice,
          .approval-section,
          .document-footer {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .section-title {
            break-after: avoid;
            page-break-after: avoid;
          }
        }

      </style>

      <div class="prescription-document">

        <!-- HEADER OPTIK -->

        <div class="prescription-header">
          <h2>${esc(p.name)}</h2>

          <p>PRESCRIPTION EYEWEAR</p>

          <p>${esc(p.address || "-")}</p>

          <p>
            Telp / WhatsApp:
            ${esc(p.phone || "-")}
          </p>
        </div>

        <!-- JUDUL DOKUMEN -->

        <h3 class="document-title">
          ${
            needsValidation
              ? "SALINAN DATA RESEP — BELUM FINAL"
              : "SALINAN RESEP KACAMATA"
          }
        </h3>

        <!-- PERINGATAN VALIDASI -->

        ${validationNotice}

        <!-- DATA PELANGGAN -->

        <table class="customer-info">

          <tr>
            <td>Nama Pelanggan</td>
            <td>
              : <b>${esc(customer.name)}</b>
            </td>
          </tr>

          <tr>
            <td>Nomor WhatsApp</td>
            <td>
              : ${esc(customer.phone || "-")}
            </td>
          </tr>

          <tr>
            <td>Nomor Nota</td>
            <td>
              : ${esc(order.id)}
            </td>
          </tr>

          <tr>
            <td>Tanggal Pencatatan</td>
            <td>
              : ${esc(formatDate(order.createdAt))}
            </td>
          </tr>

          <tr>
            <td>Dokter / Klinik</td>
            <td>
              : ${esc(order.doctor || "-")}
            </td>
          </tr>

          <tr>
            <td>Sumber Data Resep</td>
            <td>
              : ${esc(source)}
            </td>
          </tr>

          <tr>
            <td>Status Pesanan</td>
            <td>
              : ${esc(status)}
            </td>
          </tr>

          <tr>
            <td>Tipe Pesanan</td>
            <td>
              : ${
                order.type === "lensa"
                  ? "Lensa Saja"
                  : "Frame + Lensa"
              }
            </td>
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

          <div class="product-grid">

            <div class="product-item">
              <span>Model Frame</span>

              <b>
                ${esc(getFrameLabel(order))}
              </b>
            </div>

            <div class="product-item">
              <span>Jenis Lensa</span>

              <b>
                ${esc(order.lens || "-")}
              </b>
            </div>

          </div>

        </div>

        <!-- SPESIFIKASI FRAME -->

        ${frameSpecificationsHTML(order)}

        <!-- CATATAN PELANGGAN -->

        ${notes}

        <!-- STEMPEL DAN TANDA TANGAN -->

        ${
          needsValidation
            ? ""
            : `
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
            `
        }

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
