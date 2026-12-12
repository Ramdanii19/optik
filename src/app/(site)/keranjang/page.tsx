import type { Metadata } from "next";
import CartPageContent from "@/features/cart/components/CartPageContent";

export const metadata: Metadata = {
  title: "Keranjang | Optik ABC",
  description: "Lihat daftar frame pilihan Anda dan lanjutkan ke pemilihan lensa serta resep.",
};

export default function CartPage() {
  return <CartPageContent />;
}
