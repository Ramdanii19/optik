
import type {
  AdminOrder,
  OrderStatus,
} from "../types/admin";

export const orderStatuses: OrderStatus[] = [
  "Baru",
  "Perlu Validasi",
  "Proses Lab",
  "Siap Kirim",
  "Selesai",
];

export const statusStyles: Record<OrderStatus, string> = {
  Baru: "bg-blue-50 text-blue-700",
  "Perlu Validasi": "bg-amber-50 text-amber-700",
  "Proses Lab": "bg-violet-50 text-violet-700",
  "Siap Kirim": "bg-cyan-50 text-cyan-700",
  Selesai: "bg-emerald-50 text-emerald-700",
};

export const initialOrders: AdminOrder[] = [
  {
    id: "ORD-001",
    customer: "Andini Putri",
    phone: "",
    product: "Samudra Round Gold",
    date: "07 Des 2026",
    status: "Baru",
    validation: "Belum Dicek",
    notes: "Pesanan frame dan lensa kacamata.",
    prescription: null,
    labStage: 0,
  },
  {
    id: "ORD-002",
    customer: "Rizky Pratama",
    phone: "",
    product: "Kalimaya 2210",
    date: "07 Des 2026",
    status: "Perlu Validasi",
    validation: "Belum Dicek",
    notes: "Resep pelanggan perlu diperiksa.",
    prescription: {
      od: {
        sph: "-1.50",
        cyl: "-0.50",
        axis: "180",
        add: "",
      },
      os: {
        sph: "-1.25",
        cyl: "-0.25",
        axis: "170",
        add: "",
      },
      pd: "62",
    },
    labStage: 0,
  },
  {
    id: "ORD-003",
    customer: "Dinda Amelia",
    phone: "",
    product: "Lensa BlueChromic",
    date: "06 Des 2026",
    status: "Proses Lab",
    validation: "Valid",
    notes: "Lensa sedang dalam pengerjaan.",
    prescription: {
      od: {
        sph: "-2.00",
        cyl: "-0.50",
        axis: "175",
        add: "",
      },
      os: {
        sph: "-1.75",
        cyl: "0.00",
        axis: "",
        add: "",
      },
      pd: "63",
    },
    labStage: 1,
  },
  {
    id: "ORD-004",
    customer: "Nadia Safitri",
    phone: "",
    product: "Arjuna Classic Black",
    date: "06 Des 2026",
    status: "Selesai",
    validation: "Valid",
    notes: "Pesanan telah selesai.",
    prescription: {
      od: {
        sph: "-0.75",
        cyl: "0.00",
        axis: "",
        add: "",
      },
      os: {
        sph: "-1.00",
        cyl: "0.00",
        axis: "",
        add: "",
      },
      pd: "61",
    },
    labStage: 4,
  },
];
