import type { ReactNode } from "react";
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
  brandMark,
  features = [],
}: AuthPromoPanelProps) {
  return (
    <div className="flex h-full min-h-[400px] flex-col rounded-[20px] bg-hero-teal p-6 text-white sm:min-h-[460px] sm:p-8 lg:min-h-[600px]">
      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border-glass bg-white/10 text-xs font-semibold"
          >
            {brandMark ?? "ABC"}
          </div>
          <div>
            <p className="font-serif text-sm font-bold">{brandName}</p>
            <p className="mt-0.5 text-[9px] font-semibold tracking-[0.12em] text-white/75">
              {brandSubtitle}
            </p>
          </div>
        </div>
        {badge && (
          <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold text-white/80">
            {badge}
          </span>
        )}
      </header>

      <div className="mt-12 sm:mt-16">
        {eyebrow && (
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-4 max-w-sm font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-white/90">
          {description}
        </p>
      </div>

      {features.length > 0 && (
        <div className="mt-auto grid grid-cols-1 gap-2 pt-10 min-[480px]:grid-cols-3">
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
    </div>
  );
}
