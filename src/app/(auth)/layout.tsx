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
  const isRegister = usePathname() === "/register";

  return (
    <MotionConfig reducedMotion="user">
      <AuthLayout
        promoPosition={isRegister ? "right" : "left"}
        promo={<AuthPromo variant={isRegister ? "register" : "login"} />}
      >
        {children}
      </AuthLayout>
    </MotionConfig>
  );
}
