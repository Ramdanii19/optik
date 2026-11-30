import type { ReactNode } from "react";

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
    <main className="min-h-screen bg-page px-4 py-6 sm:px-6 lg:grid lg:place-items-center lg:p-8">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-3 rounded-[28px] bg-surface p-3 shadow-xl lg:min-h-[min(760px,calc(100vh-4rem))] lg:grid-cols-2 lg:gap-0 lg:p-5">
        <aside
          aria-label="Informasi tentang Optik ABC"
          className={`min-w-0 ${promoOrder}`}
        >
          {promo}
        </aside>
        <section
          className={`flex min-w-0 items-center justify-center px-5 py-10 sm:px-10 lg:px-14 ${formOrder}`}
        >
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </main>
  );
}
