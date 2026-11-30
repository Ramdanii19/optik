"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";

type PromoPosition = "left" | "right";

interface AuthLayoutProps {
  children: ReactNode;
  promo: ReactNode;
  promoPosition?: PromoPosition;
}

export default function AuthLayout({
  children,
  promo,
  promoPosition = "left",
}: AuthLayoutProps) {
  const promoOrder = promoPosition === "left" ? "order-1" : "order-2";
  const formOrder = promoPosition === "left" ? "order-2" : "order-1";

  return (
    <main className="grid min-h-screen place-items-center bg-page px-4 py-6 sm:px-6 md:p-8">
      <Card className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-3 rounded-[28px] border-0 bg-surface p-3 shadow-xl ring-0 md:min-h-[min(600px,calc(100vh-4rem))] md:grid-cols-2 md:gap-0 md:p-5">
        <motion.aside
          aria-label="Informasi tentang Optik ABC"
          className={`relative z-10 hidden min-w-0 ${promoOrder} md:block`}
          initial={false}
          layout="position"
          transition={{ layout: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
        >
          {promo}
        </motion.aside>
        <motion.section
          className={`relative z-0 flex min-w-0 items-center justify-center px-5 py-10 sm:px-10 md:px-10 lg:px-14 ${formOrder}`}
          initial={false}
          layout="position"
          transition={{ layout: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
        >
          <div className="w-full max-w-md">{children}</div>
        </motion.section>
      </Card>
    </main>
  );
}
