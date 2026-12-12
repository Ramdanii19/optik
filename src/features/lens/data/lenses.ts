export interface LensType {
  id: string;
  badge: string;
  icon: "eye" | "devices" | "sun";
  name: string;
  description: string;
  suitable: string;
  price: number;
  tone: "mint" | "amber";
}

export const lensTypes: LensType[] = [
  {
    id: "single-vision",
    badge: "Single Vision",
    icon: "eye",
    name: "Single Vision",
    description: "Satu jarak pandang, fokus jernih untuk kebutuhan penglihatan jauh atau dekat.",
    suitable: "Jauh / Dekat • Standar CR-39",
    price: 150000,
    tone: "mint",
  },
  {
    id: "anti-radiasi",
    badge: "Anti-Radiasi",
    icon: "devices",
    name: "Anti-Radiasi Blue Light",
    description: "Lapisan perlindungan ekstra untuk menahan paparan sinar biru layar komputer dan ponsel.",
    suitable: "Layar & Laptop • UV420",
    price: 330000,
    tone: "mint",
  },
  {
    id: "photochromic",
    badge: "Photochromic",
    icon: "sun",
    name: "Lensa Berubah Warna",
    description: "Otomatis menggelap saat terkena cahaya matahari di luar ruangan dan kembali bening di dalam.",
    suitable: "Luar & Dalam Ruang • Adaptif",
    price: 400000,
    tone: "amber",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    question: "Apa bedanya pesan lensa saja dan frame + lensa?",
    answer:
      "Pesan lensa saja cocok jika Anda sudah memiliki frame kacamata favorit dan hanya ingin mengganti lensa lama Anda sesuai resep baru. Lensa kami kirimkan dalam kondisi bulat siap pasang ke optik pilihan Anda. Sedangkan paket frame + lensa sudah dipotong dan dipasang presisi siap langsung dipakai.",
  },
  {
    question: "Bagaimana jika saya tidak tahu PD saya?",
    answer:
      "Anda dapat mengukur jarak pupil di depan cermin menggunakan penggaris milimeter, atau datang langsung ke gerai Optik ABC Semarang untuk pengukuran PD gratis oleh refraksionis kami.",
  },
  {
    question: "Berapa lama lensa dikerjakan?",
    answer:
      "Lensa standar dan blue light umumnya selesai dalam 1–2 hari kerja, sedangkan lensa photochromic atau resep khusus membutuhkan 2–4 hari kerja sebelum dikirim.",
  },
  {
    question: "Apakah optik lain mau memasang lensa ini?",
    answer:
      "Ya. Lensa pesanan satuan dikirim dalam bentuk uncut blank berdiameter 65–75 mm sesuai ukuran frame tujuan Anda, yang merupakan ukuran standar laboratorium sehingga dapat dipasang di optik manapun.",
  },
];