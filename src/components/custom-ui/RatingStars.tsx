import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  sizeClassName?: string;
  className?: string;
  label?: string;
}

export default function RatingStars({
  rating,
  sizeClassName = "size-4",
  className = "text-accent-gold",
  label,
}: RatingStarsProps) {
  const clamped = Math.max(0, Math.min(5, Number.isFinite(rating) ? rating : 0));

  return (
    <div
      aria-label={label ?? `Rating ${clamped} dari 5 bintang`}
      className={`flex items-center gap-0.5 ${className}`}
      role="img"
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fillPercent = Math.round(
          Math.max(0, Math.min(1, clamped - index)) * 100
        );

        return (
          <span className={`relative inline-block shrink-0 ${sizeClassName}`} key={index}>
            <Star
              aria-hidden="true"
              className={`${sizeClassName} opacity-30`}
              strokeWidth={1.75}
            />
            {fillPercent > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star
                  aria-hidden="true"
                  className={`${sizeClassName} fill-current`}
                  strokeWidth={1.75}
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
