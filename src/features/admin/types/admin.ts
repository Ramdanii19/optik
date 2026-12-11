export type OrderStatus = "perlu-dicek" | "revisi" | "sedang-dibuat" | "siap" | "selesai";
export type OrderType = "frame-lensa" | "lensa";

export interface Eye {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
  pd: string;
}

export interface Rx {
  od: Eye;
  os: Eye;
  pdMode?: "separate" | "total";
  pdTotal?: string;
}

export interface LabProgress {
  table: 1 | 2;
  step: number; // jumlah tahap yang sudah selesai (0-4)
  qc: boolean[];
}

export interface Order {
  id: string; // nomor nota
  createdAt: string; // ISO
  customerId: string;
  type: OrderType;
  frame: string;
  lens: string;
  total: number;
  status: OrderStatus;
  rx?: Rx;
  doctor?: string;
  note?: string;
  photo?: string; // data URL foto resep
  lab: LabProgress;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
}

export interface Notification {
  id: string;
  orderId: string;
  message: string;
  read: boolean;
}