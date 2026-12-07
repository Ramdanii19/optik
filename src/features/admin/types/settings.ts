export interface StoreProfile {
  name: string;
  branch: string;
  address: string;
  phone: string;
  license: string;
  hours: string;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  phone: string;
  shift: "Shift Pagi" | "Shift Siang" | "Full Shift";
  active: boolean;
}

export interface Settings {
  profile: StoreProfile;
  showStamp: boolean;
  onlineOrders: boolean;
  lensService: boolean;
  waReady: boolean;
  waReminder: boolean;
  waAlert: boolean;
}