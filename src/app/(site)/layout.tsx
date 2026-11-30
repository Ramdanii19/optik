import type { ReactNode } from "react";
import SiteFooter from "@/components/layouts/site/SiteFooter";
import SiteNavbar from "@/components/layouts/site/SiteNavbar";

interface SiteLayoutProps {
  children: ReactNode;
}

export default function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <SiteNavbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
