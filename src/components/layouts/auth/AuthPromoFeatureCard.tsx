import type { ReactNode } from "react";
import {
  Card,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";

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
    <Card
      size="sm"
      className="min-h-0 gap-0 rounded-xl border border-border-glass bg-transparent bg-glass-card p-2 text-white ring-0 lg:min-h-28 lg:p-3"
    >
      {icon && (
        <div className="mb-1 flex size-7 items-center justify-center rounded-lg border border-border-glass bg-white/10 lg:mb-2">
          {icon}
        </div>
      )}
      <CardTitle className="text-[11px] font-semibold leading-4 lg:text-xs lg:leading-5">
        {title}
      </CardTitle>
      <CardDescription className="mt-1 text-[11px] leading-4 text-white/75">
        {description}
      </CardDescription>
    </Card>
  );
}
