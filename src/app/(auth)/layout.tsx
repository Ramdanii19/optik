"use client";

import type { ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "motion/react";
import { LoaderCircle } from "lucide-react";
import AuthLayout from "@/components/layouts/auth/AuthLayout";
import AuthPromo from "@/features/auth/components/AuthPromo";
import {
  getCurrentUser,
  subscribeToAuthChanges,
} from "@/services/userService";

interface AuthRouteLayoutProps {
  children: ReactNode;
}

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export default function AuthRouteLayout({ children }: AuthRouteLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useSyncExternalStore(
    subscribeToAuthChanges,
    getCurrentUser,
    () => null
  );
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydrationSnapshot
  );
  const isRegister = pathname === "/register";
  const isRecovery =
    pathname === "/forgot-password" || pathname === "/reset-password";
  const promoVariant = isRecovery ? "recovery" : isRegister ? "register" : "login";

  useEffect(() => {
    if (currentUser) {
      router.replace(currentUser.role === "admin" ? "/admin" : "/");
    }
  }, [currentUser, router]);

  if (!isHydrated || currentUser) {
    return (
      <div
        aria-label="Memeriksa sesi"
        className="flex min-h-screen items-center justify-center text-primary"
        role="status"
      >
        <LoaderCircle aria-hidden="true" className="size-6 animate-spin" />
      </div>
    );
  }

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
