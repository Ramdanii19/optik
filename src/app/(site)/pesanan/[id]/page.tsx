import { Suspense } from "react";
import type { Metadata } from "next";
import OrderDetailContent from "@/features/orders/components/OrderDetailContent";

export const metadata: Metadata = {
  title: "Detail Pesanan | Optik ABC",
  description:
    "Detail pesanan kacamata dan lensa, status pemrosesan, serta pembayaran QRIS simulasi.",
};

export default function OrderDetailByIdPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <OrderDetailContent />
    </Suspense>
  );
}
