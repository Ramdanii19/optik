import type { ReactNode } from "react";

interface CatalogFilterGroupProps {
  title: string;
  options: string[];
  selected: string[];
  counts: Record<string, number>;
  onToggle: (value: string) => void;
  onReset: () => void;
  children?: ReactNode;
}

export default function CatalogFilterGroup({
  title,
  options,
  selected,
  counts,
  onToggle,
  onReset,
  children,
}: CatalogFilterGroupProps) {
  return (
    <div className="border-b border-[#e2e8e7] pb-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[13px] font-bold tracking-tight text-[#141d1c]">
          {title}
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-medium text-[#7a8785] transition-colors hover:text-[#0F4C4A]"
        >
          Reset
        </button>
      </div>
      <div className="space-y-2">
        {options.map((option) => (
          <label
            key={option}
            className="group flex cursor-pointer items-center justify-between"
          >
            <span className="flex items-center gap-2.5 text-[13px] text-[#111817] group-hover:text-[#0F4C4A]">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => onToggle(option)}
                className="h-4 w-4 cursor-pointer accent-[#0F4C4A]"
              />
              <span className={selected.includes(option) ? "font-medium" : ""}>
                {option}
              </span>
            </span>
            <span className="text-[11px] font-medium text-[#7a8785]">
              {counts[option] ?? 0}
            </span>
          </label>
        ))}
      </div>
      {children}
    </div>
  );
}
