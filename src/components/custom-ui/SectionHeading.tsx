import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import MeasureRule from "@/components/custom-ui/MeasureRule";

interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  descriptionClassName?: string;
  id?: string;
  action?: ReactNode;
  className?: string;
}

export default function SectionHeading({
  title,
  eyebrow,
  description,
  descriptionClassName,
  id,
  action,
  className,
}: SectionHeadingProps) {
  return (
    <div
      aria-labelledby={id}
      className={cn(
        "mb-8 flex flex-col items-start justify-between gap-4 text-left md:flex-row md:items-end",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-3 text-[13px] leading-5 text-subtle">
            <MeasureRule className="text-subtle/70" width={32} />
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "font-display text-[28px] font-normal leading-[1.15] tracking-[-0.01em] text-ink sm:text-[36px]",
            eyebrow && "mt-3",
          )}
          id={id}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-3 text-[15px] leading-6 text-ink-secondary",
              descriptionClassName ?? "max-w-2xl",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
