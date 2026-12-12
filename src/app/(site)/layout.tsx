import { Suspense, type ReactNode } from "react";
import SiteFooter from "@/components/layouts/site/SiteFooter";
import SiteNavbar from "@/components/layouts/site/SiteNavbar";

interface SiteLayoutProps {
  children: ReactNode;
}

export default function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <Suspense
        fallback={
          <header className="fixed inset-x-0 top-0 z-50 h-16 border-b border-white/10 bg-primary-dark/95" />
        }
      >
        <SiteNavbar />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
