import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
        "mb-6 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:items-end md:text-left",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl",
            eyebrow && "mt-2",
          )}
          id={id}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-2 text-sm leading-6 text-muted-foreground",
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
