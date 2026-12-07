
export type OrderStatus =
  | "Baru"
  | "Perlu Validasi"
  | "Proses Lab"
  | "Siap Kirim"
  | "Selesai";

export type ValidationStatus =
  | "Belum Dicek"
  | "Perlu Revisi"
  | "Valid";

export interface EyePrescription {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
}

export interface Prescription {
  od: EyePrescription;
  os: EyePrescription;
  pd: string;
}

export interface AdminOrder {
  id: string;
  customer: string;
  phone: string;
  product: string;
  date: string;
  status: OrderStatus;
  validation: ValidationStatus;
  notes: string;
  prescription: Prescription | null;
  labStage: number;
}
