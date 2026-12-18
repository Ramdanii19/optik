import { cn } from "@/lib/utils";

interface MeasureRuleProps {
  /** Lebar garis dalam px, kelipatan 4 */
  width?: number;
  className?: string;
}

/**
 * Garis ukur bertick ala penggaris PD (pupillary distance).
 * Signature visual Optik ABC: dipakai di heading section dan Face Match saja.
 */
export default function MeasureRule({ width = 48, className }: MeasureRuleProps) {
  const ticks = Array.from({ length: Math.floor(width / 4) + 1 }, (_, i) => i * 4);

  return (
    <svg
      aria-hidden="true"
      className={cn("shrink-0 text-current", className)}
      height="8"
      viewBox={`0 0 ${width + 1} 8`}
      width={width + 1}
    >
      <line stroke="currentColor" strokeWidth="1" x1="0" x2={width + 1} y1="7.5" y2="7.5" />
      {ticks.map((x) => (
        <line
          key={x}
          stroke="currentColor"
          strokeWidth="1"
          x1={x + 0.5}
          x2={x + 0.5}
          y1={x % 16 === 0 ? 0 : 4}
          y2="8"
        />
      ))}
    </svg>
  );
}
