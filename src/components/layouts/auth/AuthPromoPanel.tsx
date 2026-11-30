import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import AuthPromoFeatureCard from "./AuthPromoFeatureCard";

export interface AuthPromoFeature {
  title: string;
  description: string;
  icon?: ReactNode;
}

interface AuthPromoPanelProps {
  title: string;
  description: string;
  brandName?: string;
  brandSubtitle?: string;
  badge?: string;
  eyebrow?: string;
  eyebrowIcon?: ReactNode;
  brandMark?: ReactNode;
  features?: AuthPromoFeature[];
}

export default function AuthPromoPanel({
  title,
  description,
  brandName = "OPTIK ABC",
  brandSubtitle = "PRESCRIPTION EYEWEAR",
  badge = "EST. 1979",
  eyebrow = "Face Match",
  eyebrowIcon,
  brandMark,
  features = [],
}: AuthPromoPanelProps) {
  return (
    <Card className="flex h-full min-h-[400px] flex-col gap-0 rounded-[20px] border-0 bg-hero-teal p-4 text-white ring-0 sm:min-h-[460px] md:min-h-[540px] md:p-5 lg:p-8">
      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border-glass bg-white/10 text-xs font-semibold"
          >
            {brandMark ?? "ABC"}
          </div>
          <div>
            <p className="font-serif text-xs font-bold lg:text-sm">{brandName}</p>
            <p className="mt-0.5 text-[9px] font-semibold tracking-[0.12em] text-white/75">
              {brandSubtitle}
            </p>
          </div>
        </div>
        {badge && (
          <Badge className="h-auto rounded-full border-transparent bg-white/15 px-3 py-1 text-[9px] font-semibold text-white hover:bg-white/15 lg:text-[10px]">
            {badge}
          </Badge>
        )}
      </header>

      <div className="mt-8 lg:mt-16">
        {eyebrow && (
          <Badge className="h-auto gap-1.5 rounded-full border-transparent bg-white/15 px-3 py-1.5 text-[9px] font-semibold text-white hover:bg-white/15 lg:text-[10px]">
            {eyebrowIcon}
            {eyebrow}
          </Badge>
        )}
        <h2 className="mt-3 max-w-sm font-serif text-2xl font-semibold leading-tight tracking-tight lg:mt-4 lg:text-4xl">
          {title}
        </h2>
        <p className="mt-3 max-w-md text-xs leading-5 text-white/90 lg:mt-4 lg:text-sm lg:leading-6">
          {description}
        </p>
      </div>

      {features.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-2 md:grid-cols-3 lg:mt-auto lg:pt-10">
          {features.map((feature) => (
            <AuthPromoFeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
