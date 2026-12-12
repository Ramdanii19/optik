import { ORDER_TYPE } from "../data/adminData";

import type {
  Customer,
  Order,
  Rx,
} from "../types/admin";

import { formatDate } from "./customerUtils";

// ========================================
// ESCAPE HTML
// ========================================

export const esc = (v: string) =>
  v.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c]!
  );

// ========================================
// FORMAT NILAI
// ========================================

function formatValue(
  value: string | null | undefined
): string {
  const text = value?.trim();

  return text ? esc(text) : "-";
}

// ========================================
// TOTAL PD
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
// FUNGSI CETAK HTML
// ========================================

export function printHTML(
  title: string,
  body: string
) {
  const w = window.open(
    "",
    "_blank",
    "width=900,height=750"
  );

  if (!w) {
    alert(
      "Izinkan pop-up di browser untuk mencetak."
    );

    return;
  }

  w.opener = null;

  w.document.open();

  w.document.write(`
    <!DOCTYPE html>

    <html lang="id">

      <head>
        <meta charset="UTF-8">

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        >

        <title>${esc(title)}</title>

        <style>

          @page {
            size: A4 portrait;
            margin: 12mm 14mm;
          }

          * {
            box-sizing: border-box;
          }

          html,
          body {
            margin: 0;
            padding: 0;
            background: white;
          }

          body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.5;
            color: #1e293b;
            overflow-wrap: anywhere;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          table {
            border-collapse: collapse;
            width: 100%;
            margin-top: 8px;
          }

          td,
          th {
            border: 1px solid #cbd5e1;
            padding: 8px;
            text-align: center;
          }

          @media screen {
            body {
              padding: 24px;
            }
          }

          @media print {
            html,
            body {
              margin: 0;
              padding: 0;
            }

            thead {
              display: table-header-group;
            }

            tr {
              break-inside: avoid;
            }
          }

        </style>
      </head>

      <body>
        ${body}
      </body>

    </html>
  `);

  w.document.close();

  const startPrint = async () => {
    try {
      await w.document.fonts.ready;
    } catch {
      // Tetap lanjut jika font gagal dimuat.
    }

    if (w.closed) return;

    w.focus();
    w.print();
  };

  if (w.document.readyState === "complete") {
    void startPrint();
  } else {
    w.addEventListener(
      "load",
      () => {
        void startPrint();
      },
      { once: true }
    );
  }
}

// ========================================
// TABEL UKURAN LENSA
// ========================================

export const rxTableHTML = (rx: Rx) => {
  const totalOnly = rx.pdMode === "total";

  const eyes = [
    ["Kanan (OD)", rx.od],
    ["Kiri (OS)", rx.os],
  ] as const;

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

        ${eyes
          .map(
            ([name, eye]) => `
              <tr>

                <td>
                  <b>${esc(name)}</b>
                </td>

                <td>${formatValue(eye.sph)}</td>

                <td>${formatValue(eye.cyl)}</td>

                <td>${formatValue(eye.axis)}</td>

                <td>${formatValue(eye.add)}</td>

                <td>
                  ${
                    totalOnly
                      ? "-"
                      : formatValue(eye.pd)
                  }
                </td>

              </tr>
            `
          )
          .join("")}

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
};

// ========================================
// CETAK SPK LABORATORIUM
// ========================================

export function printSPK(
  orders: Order[],
  customers: Customer[]
) {
  if (!orders.length) {
    alert("Tidak ada pesanan untuk dicetak.");
    return;
  }

  // ========================================
  // DATA SPK
  // ========================================

  const documents = orders
    .map((order) => {
      const customer = customers.find(
        (item) => item.id === order.customerId
      );

      const customerName =
        customer?.name || "-";

      const customerPhone =
        customer?.phone || "-";

      const source =
        order.prescriptionSource === "OCR"
          ? "Gen AI OCR"
          : order.prescriptionSource === "MANUAL"
            ? "Input Manual"
            : "Tidak tersedia";

      const statusLabels: Record<
        Order["status"],
        string
      > = {
        "menunggu-pembayaran":
          "Menunggu Pembayaran",

        "perlu-dicek":
          "Perlu Dicek",

        revisi:
          "Butuh Revisi",

        "sedang-dibuat":
          "Sedang Dibuat",

        siap:
          "Siap Diambil",

        dikirim:
          "Dikirim",

        selesai:
          "Selesai",

        dibatalkan:
          "Dibatalkan",
      };

      const status =
        statusLabels[order.status] ??
        order.status;

      const notes =
        order.note?.trim() || "-";

      const revisionNote =
        order.revisionNote?.trim();

      const warnings =
        order.prescriptionWarnings ?? [];

      return `
        <section class="spk-document">

          <!-- HEADER -->

          <div class="spk-header">

            <h1>OPTIK ABC</h1>

            <p>PRESCRIPTION EYEWEAR</p>

            <p>Laboratorium Kacamata</p>

          </div>

          <h2 class="document-title">
            SURAT PERINTAH KERJA
          </h2>

          <div class="document-subtitle">
            LABORATORIUM KACAMATA
          </div>

          <!-- NOMOR PESANAN -->

          <div class="order-banner">

            <div>

              <span>Nomor Pesanan</span>

              <strong>${esc(order.id)}</strong>

            </div>

            <div class="lab-table">

              MEJA ${esc(String(order.lab.table))}

            </div>

          </div>

          <!-- DATA PELANGGAN -->

          <h3 class="section-title">
            Informasi Pesanan
          </h3>

          <table class="info-table">

            <tr>
              <td>Nama Pelanggan</td>
              <td>: ${esc(customerName)}</td>
            </tr>

            <tr>
              <td>Nomor WhatsApp</td>
              <td>: ${esc(customerPhone)}</td>
            </tr>

            <tr>
              <td>Tanggal Pesanan</td>
              <td>
                : ${esc(formatDate(order.createdAt))}
              </td>
            </tr>

            <tr>
              <td>Tipe Pesanan</td>
              <td>
                : ${esc(ORDER_TYPE[order.type] || "-")}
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
              <td>: ${esc(source)}</td>
            </tr>

            <tr>
              <td>Status Pesanan</td>
              <td>: ${esc(status)}</td>
            </tr>

          </table>

          <!-- PRODUK -->

          <h3 class="section-title">
            Informasi Produk
          </h3>

          <div class="product-grid">

            <div class="product-box">

              <span>Model Frame</span>

              <b>${esc(order.frame || "-")}</b>

            </div>

            <div class="product-box">

              <span>Jenis Lensa</span>

              <b>${esc(order.lens || "-")}</b>

            </div>

          </div>

          <!-- UKURAN LENSA -->

          <h3 class="section-title">
            Ukuran Lensa Kacamata
          </h3>

          ${
            order.rx
              ? rxTableHTML(order.rx)
              : `
                <div class="warning-box">
                  Data resep belum tersedia.
                  Jangan memulai pengerjaan sebelum
                  ukuran resep dikonfirmasi.
                </div>
              `
          }

          <!-- PERINGATAN RESEP -->

          ${
            warnings.length
              ? `
                <div class="warning-box">

                  <b>Catatan Pemeriksaan Resep</b>

                  <ul>
                    ${warnings
                      .map(
                        (warning) =>
                          `<li>${esc(warning)}</li>`
                      )
                      .join("")}
                  </ul>

                </div>
              `
              : ""
          }

          <!-- CATATAN LAB -->

          <div class="notes">

            <b>Catatan untuk Laboratorium</b>

            <p>${esc(notes)}</p>

            ${
              revisionNote
                ? `
                  <b>Catatan Revisi</b>

                  <p>${esc(revisionNote)}</p>
                `
                : ""
            }

          </div>

          <!-- CHECKLIST -->

          <h3 class="section-title">
            Checklist Pengerjaan
          </h3>

          <div class="checklist">

            <div>
              <span class="checkbox"></span>
              Ukur frame
            </div>

            <div>
              <span class="checkbox"></span>
              Potong lensa
            </div>

            <div>
              <span class="checkbox"></span>
              Pasang lensa ke frame
            </div>

            <div>
              <span class="checkbox"></span>
              Quality Control
            </div>

          </div>

          <!-- TANDA TANGAN -->

          <div class="signature-grid">

            <div class="signature">

              <b>Petugas Admin</b>

              <div class="signature-space"></div>

              <div class="signature-line">
                Nama & Tanda Tangan
              </div>

            </div>

            <div class="signature">

              <b>Petugas Laboratorium</b>

              <div class="signature-space"></div>

              <div class="signature-line">
                Nama & Tanda Tangan
              </div>

            </div>

          </div>

          <!-- FOOTER -->

          <div class="document-footer">

            Dokumen internal Laboratorium Optik ABC.

            <br>

            Pastikan ukuran resep, jenis lensa,
            dan frame telah diverifikasi sebelum
            pengerjaan.

          </div>

        </section>
      `;
    })
    .join("");

  // ========================================
  // STYLE SPK
  // ========================================

  const body = `
    <style>

      .spk-document {
        width: 100%;
        max-width: 182mm;
        margin: 0 auto;
        font-size: 11px;
        line-height: 1.4;
      }

      /* HEADER */

      .spk-header {
        text-align: center;
        padding-bottom: 10px;
        border-bottom: 2px solid #0f4c4a;
      }

      .spk-header h1 {
        margin: 0 0 4px;
        font-size: 23px;
        color: #0f4c4a;
        letter-spacing: 1px;
      }

      .spk-header p {
        margin: 2px 0;
        font-size: 10px;
        color: #475569;
      }

      .document-title {
        margin: 14px 0 2px;
        text-align: center;
        color: #0f4c4a;
        font-size: 16px;
      }

      .document-subtitle {
        margin-bottom: 12px;
        text-align: center;
        font-size: 10px;
        color: #64748b;
      }

      /* NOMOR PESANAN */

      .order-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        background: #f1f5f9;
        border-radius: 6px;
      }

      .order-banner span {
        display: block;
        color: #64748b;
        font-size: 10px;
      }

      .order-banner strong {
        display: block;
        margin-top: 3px;
        font-size: 14px;
        color: #0f4c4a;
      }

      .lab-table {
        background: #0f4c4a;
        color: white;
        padding: 8px 16px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: bold;
      }

      /* INFORMASI PESANAN */

      .section-title {
        margin: 12px 0 6px;
        font-size: 12px;
        color: #0f4c4a;
      }

      .info-table {
        margin: 0;
      }

      .info-table td {
        padding: 3px 5px;
        border: none;
        text-align: left;
        vertical-align: top;
        font-size: 11px;
      }

      .info-table td:first-child {
        width: 135px;
        color: #475569;
      }

      /* PRODUK */

      .product-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .product-box {
        padding: 9px 12px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
      }

      .product-box span {
        display: block;
        margin-bottom: 4px;
        color: #64748b;
        font-size: 10px;
      }

      .product-box b {
        font-size: 11px;
      }

      /* TABEL RESEP */

      .rx-table {
        margin: 0;
      }

      .rx-table th {
        background: #0f4c4a;
        color: white;
        padding: 8px 5px;
        font-size: 11px;
      }

      .rx-table td {
        padding: 9px 5px;
        font-size: 11px;
      }

      .rx-table tbody tr:nth-child(even) {
        background: #f8fafc;
      }

      /* TOTAL PD */

      .pd-summary {
        margin-top: 7px;
        padding: 8px 10px;
        background: #f1f5f9;
        border-radius: 5px;
      }

      .pd-summary span {
        margin-left: 12px;
        font-size: 10px;
        color: #64748b;
      }

      /* PERINGATAN */

      .warning-box {
        margin-top: 8px;
        padding: 9px 12px;
        background: #fffbeb;
        border: 1px solid #fde68a;
        border-radius: 6px;
        color: #92400e;
      }

      .warning-box ul {
        margin: 5px 0 0;
        padding-left: 18px;
      }

      /* CATATAN */

      .notes {
        margin-top: 10px;
        padding: 9px 12px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
      }

      .notes p {
        margin: 4px 0;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      /* CHECKLIST */

      .checklist {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        padding: 10px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
      }

      .checklist > div {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .checkbox {
        display: inline-block;
        width: 12px;
        height: 12px;
        flex-shrink: 0;
        border: 1px solid #475569;
        border-radius: 2px;
      }

      /* TANDA TANGAN */

      .signature-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
        margin-top: 18px;
      }

      .signature {
        text-align: center;
      }

      .signature-space {
        height: 32px;
      }

      .signature-line {
        max-width: 160px;
        margin: 0 auto;
        padding-top: 4px;
        border-top: 1px solid #475569;
        font-size: 10px;
      }

      /* FOOTER */

      .document-footer {
        margin-top: 14px;
        padding-top: 7px;
        border-top: 1px solid #cbd5e1;
        text-align: center;
        font-size: 9px;
        color: #64748b;
      }

      /* PENGATURAN HALAMAN CETAK */

      @media print {

        .spk-document + .spk-document {
          break-before: page;
          page-break-before: always;
        }

        .spk-header,
        .order-banner,
        .info-table,
        .product-grid,
        .rx-table,
        .pd-summary,
        .checklist,
        .signature-grid,
        .document-footer {
          break-inside: avoid;
          page-break-inside: avoid;
        }

      }

      @media screen {

        .spk-document + .spk-document {
          margin-top: 40px;
          padding-top: 24px;
          border-top: 2px dashed #cbd5e1;
        }

      }

    </style>

    ${documents}
  `;

  printHTML(
    "Surat Perintah Kerja Laboratorium",
    body
  );
}