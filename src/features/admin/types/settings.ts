
export interface StoreInformation {
  name: string;
  email: string;
  phone: string;
  address: string;
  description: string;
}

export interface AdminProfile {
  name: string;
  email: string;
}

export interface OperatingHours {
  open: string;
  close: string;
  days: string[];
}

export interface NotificationPreferences {
  newOrder: boolean;
  prescriptionValidation: boolean;
  laboratoryUpdate: boolean;
  completedOrder: boolean;
}

export interface SystemPreferences {
  showOrderSummary: boolean;
  showValidationReminder: boolean;
  showLabReminder: boolean;
}

export interface AdminSettingsData {
  store: StoreInformation;
  profile: AdminProfile;
  operatingHours: OperatingHours;
  notifications: NotificationPreferences;
  system: SystemPreferences;
}

export const defaultAdminSettings: AdminSettingsData = {
  store: {
    name: "Optik ABC",
    email: "",
    phone: "",
    address: "",
    description:
      "Toko optik yang menyediakan frame dan lensa kacamata.",
  },

  profile: {
    name: "Admin Toko",
    email: "",
  },

  operatingHours: {
    open: "08:00",
    close: "21:00",
    days: [
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
      "Minggu",
    ],
  },

  notifications: {
    newOrder: true,
    prescriptionValidation: true,
    laboratoryUpdate: true,
    completedOrder: true,
  },

  system: {
    showOrderSummary: true,
    showValidationReminder: true,
    showLabReminder: true,
  },
};
