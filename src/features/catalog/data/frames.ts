export interface Frame {
  id: string;
  name: string;
  description: string;
  category: string;
  material: string;
  faceShapes: string[];
  size: string;
  price: number;
  image: string;
    weight?: string;
  shape?: string;
  color?: string;
  gallery?: { label: string; src: string }[];
}

export const MIN_PRICE = 250000;
export const MAX_PRICE = 1850000;

export const categories = ["Kacamata Baca", "Kacamata Progresif", "BlueChromic", "Sunglasses Polarized"];
export const materials = ["Asetat Selulosa", "Titanium Murni", "Metal Klasik"];
export const faceShapes = ["Oval", "Persegi", "Bulat", "Hati"];

// Data contoh dari desain Stitch. Nanti bisa diganti data dari database/API.
export const frames: Frame[] = [
  {
    id: "kalimaya-2210-tortoise",
    name: "Kalimaya 2210 Tortoise",
    description: "Asetat selulosa premium dengan engsel pegas 5-barrel",
    category: "Kacamata Baca",
    material: "Asetat Selulosa",
    faceShapes: ["Oval", "Persegi"],
    size: "52-18-145",
    price: 385000,
        weight: "22 g",
    shape: "Cat-eye",
    color: "Tortoise",
    gallery: [
      {
        label: "Tampak 3/4",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBAVl3n3KDK1ht4xLI-McUi-eAfH4Z8zYBZzYG84PLbhH5Q3rNZ8R80C949UZS44MP_p1mijiTYUioIGL_qRvpxM1zz9HP3LN4yLmErbrROe8upz05DQXEMZ8x76XTKSdfSJC9Z15-csAmGaGqNBlgpXgmf8H9YitEyHbjb5N_JzpdUoze4LKqJi_KCvh3FaiWJmXXznowFXneefFgd1cz1K7JXb699ludw2OvPByQXOML9E07hQMvBhQ",
      },
      {
        label: "Depan",
        src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCyQpVE4w88qeKsQe71ERESI5_FT_EjErUgTVcqy5m1rnUGLqIP4t_LhKfqDdtym81nWCPzNfmPqtOeKW67B8ZBzBhjP8oyrXQbMccRj0QFNQX9pXFw-GPPyULq0OlhN-XruJMnxju0Mbqj2waFy160nhjNoPVk-F5vC72JfBZnEgW-501B2tLbjGTDLVVEWoTfYItG5Rirn8ZlHbXXRMpgealvv5QzirBo8FXdem_IjNlAVgvfeIRZCQ",
      },
      {
        label: "Dipakai di wajah",
        src: "https://lh3.googleusercontent.com/aida/ALJJyrCh6gB442_dynGCwxWl4naPHTdJusznv_A581ByiUhZexCqX1doHJJalnRAj7qOPe4JtomTPJbr1n931r4D_kbHlfTLLxH_v4Z2DbNadia7y_WdtkLBZNYzArvffgNLPKYtzvjywDIkC7YhEnH3a-qWRNvafF80su8qMTqUWV3Np5t6rT3-Bu-S5yZcjr2DQUPtILiNCx6ibJ2TKkKGV6m3_5xM9ZhthveZtwMF0AgF",
      },
    ],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCHziTAisLHUwADMbrjKQSvjw8DF9vXthRNR_V08RC-JEGzdTM8_Ra9bogzpa478bdGr_i-mYAXAHenNHe1xUc5ZPBxhyGgFoUymJ-QIzXsUaT5s4_vJ5JX_xt5OiGjILQCuzXDC2RlOw1HEIW2g553JSxnjfbxrFSmDkIOaD7fau3pjEVpsP2d200l7-1a5Y0a2ZpUkihVgOLxHyCKCWXMq9YGMjhnlT_6zDIEQur9ocjYGx48NpM10g",
  },
  {
    id: "samudra-round-gold",
    name: "Samudra Round Gold",
    description: "Titanium ultra-ringan 7.8g anti-alergi lapisan emas 18k",
    category: "BlueChromic",
    material: "Titanium Murni",
    faceShapes: ["Persegi", "Hati"],
    size: "49-20-142",
    price: 650000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCsCuq_yhWQboGj5t8m_RUKXb8Zh_nzHQTQK3BjZnBiHP8ib6FQ9Tj5wDWaoZIGKFQ5k9gWCsx6vbk-LaPpsxklr4sUrISOdVGU5RGoDF5x3ZrA14I7DT6iYAPDKQx8AduMBFFaEu1ZpKMFXG8ZJq4ehLcaZYzzeEhnqV3seScX2S_91R8O2ALS9kauZuj9D2D5WE2Sh-2S8sFP86JfJ8g4daba7kALUy422BzlaxXQ",
  },
  {
    id: "arjuna-classic-black",
    name: "Arjuna Classic Black",
    description: "Desain kontemporer wayfarer dengan bobot 19.5g stabil",
    category: "Kacamata Baca",
    material: "Asetat Selulosa",
    faceShapes: ["Bulat", "Oval"],
    size: "53-17-142",
    price: 425000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDO41kJSov4in4u-Iz-A_thJsM4AQ1xpfkGs2N3SGgcQybQoFGBXkmNu7B80KZMWhMv0N65JnihsJTOdhxyviHkhGA_nIxdRNWJaF3wyp9yW9BvOdLMBKH2RtG64ovFCFk1rCTUtcp_0Wl1Ksn71gkaYakkCyKexibEIoRG-EO0ZYA9xaIpq4S1KANROiY4UXOHIojPQAT2LdAtklt7FFMmM6bP9mX939d05xvPCnB7UoGyo2tw4Zd7tQ",
  },
  {
    id: "sekar-butterfly-tortoise",
    name: "Sekar Butterfly Tortoise",
    description: "Cat-eye butterfly elegan mempertegas garis tulang pipi",
    category: "Kacamata Progresif",
    material: "Asetat Selulosa",
    faceShapes: ["Hati", "Oval"],
    size: "53-17-140",
    price: 520000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAYERoi4ENhBLLFRb1k5S2ATzrhaSTVm0ENacbrPhQSZFJ107yXv1Ngpl2AUYD2JZYvRwKstfQccaemmCJ1-Xo__4vPYsZH7JfEXawI0qu_28fNS6d1Aps_KT5y5bLTODsuJ2l0gD7vX6F03juMX5w2riJULVr80gJpBRtTiUc6QcvfFLp607w8UzEZCDiVfC8CHb84TNPNp1BaqY_F0C66cj9CFIlwhwoBFQHFNHjJKvbj3GW-uiuF0A",
  },
  {
    id: "kudus-titanium-light",
    name: "Kudus Titanium Light",
    description: "Titanium murni 8.2g tangguh dengan nosepad silikon medis",
    category: "BlueChromic",
    material: "Titanium Murni",
    faceShapes: ["Oval", "Bulat"],
    size: "49-19-142",
    price: 690000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAzqwfcYJFW1fN3456x5_sYdac7z0sDqL0h_agoXGt9Y_UwHNvCCR_DU40ytvxu_8CV7DVkFRzObuqnXrThb5NKsaCCSqf1Lht_7DNoohG-fS9FRQGcVL8yJ83ZPhDaf7mzAWzZ5oHIufYHWSrw2fzdMYe0ldWggNKNXN4gA1uQE7gSLDMV3iv0kKjVEJf7zru76GLY2aXqWNjhKkgBLeQk1nb8oHQzyfIiNi9JF3uQ",
  },
  {
    id: "kalimaya-honey-demi",
    name: "Kalimaya Honey Demi",
    description: "Nuansa amber madu hangat cocok untuk warna kulit tropis",
    category: "Sunglasses Polarized",
    material: "Asetat Selulosa",
    faceShapes: ["Persegi", "Oval"],
    size: "51-19-142",
    price: 395000,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCEbyVwwODCdAVSW-3TaNJx4nWzU54pWwv7vf9Bj54APLxcNzt3NzeNBszAze4shfzbXimrMWczYASVQCl0P7hg02WyOokmOAChgpSLKFlSQQID8tLzJ2vgC3B9LEIdFCR9Yo8Hlaav99DnjAOqZbNO7fF4K4zgpBFVoAX7XdMFQgjVPOTqFcLAsKAx1GbbUxWwgPCGG2_U_2wS0rSCvUbBVtJFguRsOOMn7m7cFJrIhIvJeBD77fcMZQ",
  },
];

export function getFrameById(id: string) {
  return frames.find((f) => f.id === id);
}