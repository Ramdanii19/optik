
import type { AdminOrder } from "../types/admin";

export function exportPrescriptions(
  orders: AdminOrder[]
): boolean {
  const validOrders = orders.filter(
    (order) =>
      order.validation === "Valid" &&
      order.prescription !== null
  );

  if (validOrders.length === 0) {
    return false;
  }

  const headers = [
    "Nomor Pesanan",
    "Nama Pelanggan",
    "Nomor WhatsApp",
    "Produk",
    "Tanggal Pesanan",
    "OD SPH",
    "OD CYL",
    "OD AXIS",
    "OD ADD",
    "OS SPH",
    "OS CYL",
    "OS AXIS",
    "OS ADD",
    "PD",
    "Status Validasi",
    "Status Pesanan",
  ];

  const escapeCSV = (value: unknown) => {
    let text = String(value ?? "");

    // Mencegah formula injection pada spreadsheet.
    if (
      /^[\s]*[=+\-@]/.test(text) &&
      !/^[+-]?\d+(?:[.,]\d+)?$/.test(text)
    ) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  const rows = validOrders.map((order) => {
    const rx = order.prescription;

    return [
      order.id,
      order.customer,
      order.phone,
      order.product,
      order.date,
      rx?.od.sph,
      rx?.od.cyl,
      rx?.od.axis,
      rx?.od.add,
      rx?.os.sph,
      rx?.os.cyl,
      rx?.os.axis,
      rx?.os.add,
      rx?.pd,
      order.validation,
      order.status,
    ]
      .map(escapeCSV)
      .join(";");
  });

  const csv = [
    headers.map(escapeCSV).join(";"),
    ...rows,
  ].join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  link.href = url;

  link.download =
    `data-resep-pelanggan-${date}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return true;
}
