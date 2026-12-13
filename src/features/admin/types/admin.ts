import type {
  OrderStatus as BackendOrderStatus,
} from "@/features/orders/services/orderService";

// STATUS FRONTEND ADMIN
export type OrderStatus =
  | "menunggu-pembayaran"
  | "perlu-dicek"
  | "revisi"
  | "sedang-dibuat"
  | "siap"
  | "dikirim"
  | "selesai"
  | "dibatalkan";

// STAGE ASLI BACKEND
export type BackendAdminStage =
  | "menunggu-bayar"
  | "perlu-dicek"
  | "revisi"
  | "sedang-dibuat"
  | "siap"
  | "dikirim"
  | "selesai"
  | "dibatalkan";

// JENIS PESANAN
export type OrderType =
  | "frame-lensa"
  | "lensa";

// UKURAN MATA
export interface Eye {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
  pd: string;
}

// RESEP KACAMATA
export interface Rx {
  od: Eye;
  os: Eye;
  pdMode?: "separate" | "total";
  pdTotal?: string;
}

// PROGRES LAB
export interface LabProgress {
  table: 1 | 2;
  step: number;
  qc: boolean[];
}

// DATA PESANAN
export interface Order {
  id: string;

  backendId?: string;
  backendStatus?: BackendOrderStatus;
  backendStage?: BackendAdminStage;

  nextStages?: OrderStatus[];

  source?: "backend" | "local";

  createdAt: string;
  customerId: string;

  type: OrderType;

  frame: string;
  lens: string;

  frameId?: string;
  lensId?: string;

  frameSize?: {
    width: number | null;
    bridge: number | null;
    height: number | null;
    type: "full_rim" | "semi_rimless" | "rimless" | null;
    lensDiameter: number | null;
  };

  customerNote?: string;

  total: number;
  status: OrderStatus;

  rx?: Rx;

  doctor?: string;
  note?: string;
  adminNote?: string;
  revisionNote?: string;

  photo?: string;

  paidAt?: string | null;
  readyAt?: string | null;

  prescriptionSource?: "MANUAL" | "OCR";
  prescriptionWarnings?: string[];

  lab: LabProgress;
}

// DATA PELANGGAN
export interface Customer {
  id: string;
  name: string;
  phone: string;

  email?: string | null;
  hasAccount?: boolean;
  orderCount?: number;
  lastOrderAt?: string | null;
  createdAt?: string;
}

// NOTIFIKASI
export interface Notification {
  id: string;
  orderId: string;
  message: string;
  read: boolean;
}

// PAGINATION API
export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// STATISTIK PELANGGAN
export interface CustomerStats {
  total: number;
  activeThisMonth: number;
  newCustomers: number;
}

// STATISTIK DASHBOARD
export interface AdminSummary {
  period: {
    orders: number;
    revenue: number;
    toProcess: number;
    ready: number;
  };

  tasks: {
    "perlu-dicek": number;
    revisi: number;
    "sedang-dibuat": number;
    siap: number;
  };

  chart: {
    key: string;
    frameLens: number;
    lensOnly: number;
    revenue: number;
  }[];
}