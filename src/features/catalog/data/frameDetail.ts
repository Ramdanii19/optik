export const frameDetailTabs = [
  { id: "specs", label: "Detail & Spesifikasi" },
  { id: "reviews", label: "Ulasan Pelanggan" },
  { id: "lenses", label: "Panduan Resep & Lensa" },
] as const;

export type FrameDetailTab = (typeof frameDetailTabs)[number]["id"];

export const sampleFrameReviews = [
  {
    initials: "RW",
    name: "Rina Wulandari",
    date: "2 hari lalu",
    likes: 14,
    text: "Ukuran 52-18 pas sekali di pangkal hidung dan tidak mudah melorot saat dipakai bekerja seharian. Kualitas asetatnya kokoh dan rapi.",
  },
  {
    initials: "AD",
    name: "Alex Done",
    date: "5 hari lalu",
    likes: 8,
    text: "Bentuk cat-eye tidak berlebihan, cocok untuk wajah lonjong. Pengiriman ke Jakarta aman dan cepat sampai dalam dua hari.",
  },
  {
    initials: "DS",
    name: "Dansky Santoso",
    date: "1 minggu lalu",
    likes: 5,
    text: "Warna tortoiseshell aslinya sangat elegan dan tidak kusam. Gagang kacamata tidak menekan pelipis sama sekali.",
  },
];

export const sampleRatingBars = [
  { label: "5 bintang", value: 85 },
  { label: "4 bintang", value: 12 },
  { label: "3 bintang", value: 3 },
  { label: "2 bintang", value: 0 },
  { label: "1 bintang", value: 0 },
];

export const prescriptionTerms = [
  {
    title: "SPH (Sphere)",
    text: "Tingkat rabun jauh (minus) atau rabun dekat (plus).",
  },
  {
    title: "CYL (Cylinder)",
    text: "Kekuatan koreksi untuk kondisi astigmatisme atau silinder.",
  },
  {
    title: "AXIS (Sudut)",
    text: "Orientasi koreksi silinder dalam derajat, dari 1 hingga 180 derajat.",
  },
  {
    title: "PD (Pupillary Distance)",
    text: "Jarak antara titik tengah kedua pupil dalam milimeter.",
  },
];

export const frameLensTypes = [
  {
    title: "Standar Single Vision",
    text: "Lensa optik jernih untuk satu fokus jarak jauh atau jarak baca dekat.",
    price: "Termasuk dasar",
  },
  {
    title: "Blue Light / Anti Radiasi",
    text: "Lensa dengan filter untuk mengurangi transmisi sebagian cahaya biru.",
    price: "+ Rp 180.000",
  },
  {
    title: "Photochromic",
    text: "Transparan di dalam ruangan dan menggelap saat terpapar sinar UV.",
    price: "+ Rp 250.000",
  },
  {
    title: "Progresif",
    text: "Kombinasi jarak jauh, menengah, dan dekat tanpa garis pembatas di lensa.",
    price: "+ Rp 400.000",
  },
];

export const frameOrderSteps = [
  {
    title: "Pilih Frame",
    text: "Tentukan warna frame dan cek kesesuaian ukuran wajah Anda.",
  },
  {
    title: "Isi Resep",
    text: "Masukkan angka SPH, CYL, AXIS, dan PD atau unggah foto resep.",
  },
  {
    title: "Resep Ditinjau Optik",
    text: "Refraksionis optik memverifikasi keabsahan data parameter optik Anda.",
  },
  {
    title: "Lensa Dibuat & Dikirim",
    text: "Lensa presisi dipasang rapi pada frame, dicek, lalu dikirim aman.",
  },
];
