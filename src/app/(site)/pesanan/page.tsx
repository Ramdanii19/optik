import type { Metadata } from "next";
import OrderHistoryContent from "@/features/orders/components/OrderHistoryContent";

export const metadata: Metadata = {
  title: "Riwayat Pesanan | Optik ABC",
  description:
    "Pantau status pesanan kacamata dan lensa Anda, lihat detail resep, dan selesaikan pembayaran.",
};

export default function OrdersPage() {
  return <OrderHistoryContent />;
}
