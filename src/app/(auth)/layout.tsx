"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import AuthLayout from "@/components/layouts/auth/AuthLayout";
import AuthPromo from "@/features/auth/components/AuthPromo";

interface AuthRouteLayoutProps {
  children: ReactNode;
}

export default function AuthRouteLayout({ children }: AuthRouteLayoutProps) {
  const pathname = usePathname();
  const isRegister = pathname === "/register";
  const isRecovery = pathname === "/forgot-password";
  const promoVariant = isRecovery ? "recovery" : isRegister ? "register" : "login";

  return (
    <MotionConfig reducedMotion="user">
      <AuthLayout
        promoPosition={isRegister || isRecovery ? "right" : "left"}
        promo={<AuthPromo variant={promoVariant} />}
      >
        {children}
      </AuthLayout>
    </MotionConfig>
  );
}
