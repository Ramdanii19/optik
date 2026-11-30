import type { ReactNode } from "react";

interface AuthPromoFeatureCardProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export default function AuthPromoFeatureCard({
  title,
  description,
  icon,
}: AuthPromoFeatureCardProps) {
  return (
    <article className="flex min-h-28 flex-col rounded-xl border border-border-glass bg-glass-card p-3 text-white backdrop-blur-sm">
      {icon && (
        <div className="mb-2 flex size-7 items-center justify-center rounded-lg border border-border-glass bg-white/10">
          {icon}
        </div>
      )}
      <h3 className="text-xs font-semibold leading-5">{title}</h3>
      <p className="mt-1 text-[11px] leading-4 text-white/75">{description}</p>
    </article>
  );
}
