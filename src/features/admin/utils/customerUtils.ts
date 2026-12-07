
import type { AdminOrder } from "../types/admin";

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  totalOrders: number;
  completedOrders: number;
  totalPrescriptions: number;
  orders: AdminOrder[];
}

export function normalizePhone(
  phone: string
): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    return "62" + digits.slice(1);
  }

  return digits;
}

export function buildCustomers(
  orders: AdminOrder[]
): CustomerRecord[] {
  const customers = new Map<
    string,
    CustomerRecord
  >();

  orders.forEach((order) => {
    const phone = normalizePhone(
      order.phone || ""
    );

    // Pesanan tanpa nomor WhatsApp
    // tidak digabung berdasarkan nama.
    const customerId = phone
      ? `phone:${phone}`
      : `order:${order.id}`;

    const hasValidPrescription =
      order.validation === "Valid" &&
      Boolean(order.prescription);

    const existing =
      customers.get(customerId);

    if (existing) {
      existing.totalOrders += 1;

      existing.orders.push(order);

      if (order.status === "Selesai") {
        existing.completedOrders += 1;
      }

      if (hasValidPrescription) {
        existing.totalPrescriptions += 1;
      }

      return;
    }

    customers.set(customerId, {
      id: customerId,
      name: order.customer,
      phone: order.phone || "",
      totalOrders: 1,
      completedOrders:
        order.status === "Selesai" ? 1 : 0,
      totalPrescriptions:
        hasValidPrescription ? 1 : 0,
      orders: [order],
    });
  });

  return Array.from(
    customers.values()
  ).sort((a, b) =>
    a.name.localeCompare(b.name, "id")
  );
}

export function getInitials(
  name: string
): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "?"
  );
}

export function exportCustomers(
  customers: CustomerRecord[]
): boolean {
  if (customers.length === 0) {
    return false;
  }

  const headers = [
    "Nama Pelanggan",
    "Nomor WhatsApp",
    "Total Pesanan",
    "Pesanan Selesai",
    "Total Resep Valid",
    "Kategori Pelanggan",
  ];

  const escapeCSV = (value: unknown) => {
    let text = String(value ?? "");

    if (/^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  const rows = customers.map(
    (customer) =>
      [
        customer.name,
        customer.phone
          ? "'" + customer.phone
          : "",
        customer.totalOrders,
        customer.completedOrders,
        customer.totalPrescriptions,
        customer.totalOrders > 1
          ? "Pelanggan Berulang"
          : "Pelanggan Baru",
      ]
        .map(escapeCSV)
        .join(";")
  );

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

  link.href = url;

  link.download =
    "data-pelanggan-optik-abc.csv";

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return true;
}
