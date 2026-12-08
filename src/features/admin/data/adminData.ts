import type { Customer, Eye, Notification, Order, OrderStatus, OrderType, Rx } from "../types/admin";
import type { Settings, Staff } from "../types/settings";

export const STATUS: Record<OrderStatus, { label: string; color: string }> = {
  "perlu-dicek": { label: "Perlu Dicek", color: "bg-amber-100 text-amber-800" },
  revisi: { label: "Butuh Revisi", color: "bg-red-100 text-red-700" },
  "sedang-dibuat": { label: "Sedang Dibuat", color: "bg-sky-100 text-sky-800" },
  siap: { label: "Siap Diambil", color: "bg-[var(--admin-accent,#c99738)] text-[var(--admin-dark,#072f2e)]" },
  selesai: { label: "Selesai", color: "bg-slate-100 text-slate-600" },
};

export const ORDER_TYPE: Record<OrderType, string> = {
  "frame-lensa": "Frame + Lensa Resep",
  lensa: "Lensa Saja",
};

export const LAB_STEPS = ["Ukur Frame", "Potong Lensa", "Pasang ke Frame", "Quality Control"];
export const QC_ITEMS = [
  "Ukuran dan axis lensa sesuai resep",
  "Jarak mata (PD) sudah tepat",
  "Lensa terpasang rapi di frame",
  "Bebas goresan atau retak",
];

export const FRAMES = [
  { name: "Ray-Ban RB5154 Clubmaster", price: 1650000 },
  { name: "Oakley OX8156 Holbrook", price: 1850000 },
  { name: "Owndays Air Ultem", price: 990000 },
  { name: "Tom Ford Acetate Classic", price: 3200000 },
];

export const LENSES = [
  { name: "Single Vision 1.56", price: 350000 },
  { name: "Blue Light 1.60", price: 650000 },
  { name: "Photochromic 1.60", price: 850000 },
  { name: "Progresif 1.67", price: 1800000 },
];

const eye = (sph: string, cyl = "0.00", axis = "", add = "", pd = "31.0"): Eye => ({ sph, cyl, axis, add, pd });
const rx = (od: Eye, os: Eye): Rx => ({ od, os });

// Tanggal dibuat relatif terhadap hari ini supaya data contoh selalu terlihat segar.
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

export const SEED_CUSTOMERS: Customer[] = [
  { id: "c1", name: "Rina Wulandari", phone: "0812-3456-7890" },
  { id: "c2", name: "Dimas Arya", phone: "0813-9988-1122" },
  { id: "c3", name: "Nadia Kirana", phone: "0811-2233-4455" },
  { id: "c4", name: "Hendra Wijaya", phone: "0856-7788-9900" },
  { id: "c5", name: "Siti Aminah", phone: "0819-4455-6677" },
  { id: "c6", name: "Budi Santoso", phone: "0878-1122-3344" },
];

function order(
  no: number, days: number, customerId: string, type: OrderType, frame: string, lens: string,
  total: number, status: OrderStatus, r?: Rx, table: 1 | 2 = 1, step = 0,
): Order {
  const done = status === "siap" || status === "selesai";
  return {
    id: `ABC-2026-0${no}`, createdAt: daysAgo(days), customerId, type, frame, lens, total, status, rx: r,
    lab: { table, step: done ? 4 : step, qc: [done, done, done, done] },
  };
}

export const SEED_ORDERS: Order[] = [
  order(8912, 0, "c1", "frame-lensa", "Ray-Ban RB5154 Clubmaster", "Progresif 1.67", 3450000, "perlu-dicek",
    rx(eye("-2.25", "-0.75", "180", "+1.50", "31.5"), eye("-2.00", "-0.50", "175", "+1.50", "30.5"))),
  order(8909, 0, "c2", "frame-lensa", "Oakley OX8156 Holbrook", "Blue Light 1.60", 2500000, "perlu-dicek",
    rx(eye("-3.50", "0.00", "", "", "34.0"), eye("-3.25", "0.00", "", "", "34.0"))),
  order(8905, 1, "c3", "frame-lensa", "Tom Ford Acetate Classic", "Progresif 1.67", 5000000, "sedang-dibuat",
    rx(eye("-1.75"), eye("-1.50")), 1, 2),
  order(8901, 1, "c5", "frame-lensa", "Owndays Air Ultem", "Single Vision 1.56", 1340000, "sedang-dibuat",
    rx(eye("-1.00"), eye("-1.25")), 2, 0),
  order(8898, 2, "c4", "frame-lensa", "Owndays Air Ultem", "Photochromic 1.60", 1840000, "siap",
    rx(eye("+1.25"), eye("+1.50", "0.00", "", "", "32.0")), 2),
  order(8885, 3, "c6", "lensa", "", "Blue Light 1.60", 650000, "siap",
    rx(eye("+1.00", "0.00", "", "+1.75"), eye("+1.25", "0.00", "", "+1.75"))),
  order(7712, 380, "c1", "frame-lensa", "Owndays Air Ultem", "Single Vision 1.56", 1340000, "selesai",
    rx(eye("-2.00", "-0.50", "180"), eye("-1.75", "-0.50", "175"))),
  order(4415, 1500, "c5", "lensa", "", "Single Vision 1.56", 350000, "selesai", rx(eye("-0.75"), eye("-1.00"))),
  order(4198, 1550, "c6", "frame-lensa", "Ray-Ban RB5154 Clubmaster", "Progresif 1.67", 3450000, "selesai",
    rx(eye("+1.00", "0.00", "", "+1.75"), eye("+1.25", "0.00", "", "+1.75"))),
];

export const SEED_NOTIFICATIONS: Notification[] = [
  { id: "n1", orderId: "ABC-2026-08909", message: "Jarak mata (PD) 68 mm perlu dicek ulang.", read: false },
  { id: "n2", orderId: "ABC-2026-08912", message: "Resep baru menunggu validasi.", read: false },
];

export const SEED_STAFF: Staff[] = [
  { id: "s1", name: "Dr. Ratna, O.D", role: "Refraksionis Optisien", phone: "0812-0000-0001", shift: "Shift Pagi", active: true },
  { id: "s2", name: "Aris Sutanto", role: "Teknisi Lab Meja 1", phone: "0812-0000-0002", shift: "Shift Pagi", active: true },
  { id: "s3", name: "Budi Pratama", role: "Teknisi Lab Meja 2", phone: "0812-0000-0003", shift: "Shift Siang", active: true },
  { id: "s4", name: "Sinta Dewi", role: "Admin Kasir", phone: "0812-0000-0004", shift: "Shift Pagi", active: true },
];

export const SEED_SETTINGS: Settings = {
  profile: {
    name: "OPTIK ABC_KACAMATA79",
    branch: "Pandanaran, Semarang",
    address: "Jl. Pandanaran No. 79, Mugassari, Semarang Selatan",
    phone: "0812-3456-7890",
    license: "445/102/DINKES-SMG/2024",
    hours: "09.00 - 21.00 WIB",
  },
  showStamp: true,
  onlineOrders: true,
  lensService: true,
  waReady: true,
  waReminder: false,
  waAlert: true,
};