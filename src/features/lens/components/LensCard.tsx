import { useState } from "react";
import { ArrowRight, Eye, Info, MonitorSmartphone, Sun } from "lucide-react";
import type { LensType } from "@/features/lens/data/lenses";

const icons = {
  eye: Eye,
  devices: MonitorSmartphone,
  sun: Sun,
};

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface LensCardProps {
  lens: LensType;
  onChoose: (lens: LensType) => void;
}

export default function LensCard({ lens, onChoose }: LensCardProps) {
  const [showInfo, setShowInfo] = useState(false);
  const Icon = icons[lens.icon];
  const amber = lens.tone === "amber";

  return (
    <article className="group flex min-w-0 flex-col justify-between rounded-2xl border border-[#e2e8e7] bg-white p-4 transition-all duration-300 hover:border-[#0F4C4A]/30 hover:shadow-lg">
      <div>
        <div className="relative mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#ecf4f2] p-2">
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#1C2524]">
            {lens.badge}
          </span>
          <span className="flex size-20 items-center justify-center rounded-full bg-white/80 shadow-inner">
            <Icon className={amber ? "size-8 text-amber-700" : "size-8 text-[#0F4C4A]"} />
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="text-[17px] font-bold tracking-tight text-[#141d1c] transition-colors group-hover:text-[#0F4C4A]">
            {lens.name}
          </h3>
          <p className="line-clamp-1 text-xs leading-relaxed text-[#7a8785]">
            {lens.description}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#0F4C4A]">
            <span>Cocok: {lens.suitable}</span>
          </div>
        </div>

        {showInfo && (
          <p className="mt-3 rounded-lg bg-[#f5f1e8] p-2.5 text-[11px] leading-relaxed text-[#4b5756]">
            Harga yang tercantum hanya untuk lensa. Jenis lensa final dipilih
            pada form pemesanan.
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#f0f4f3] pt-4">
        <span className="rounded-full bg-[#111817] px-3.5 py-1.5 text-xs font-bold tracking-tight text-white shadow-sm">
          {rupiah.format(lens.price)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Info ${lens.name}`}
            aria-expanded={showInfo}
            onClick={() => setShowInfo((value) => !value)}
            className="relative z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#d8e2e0] bg-white text-[#111817] shadow-sm transition-all hover:border-[#0F4C4A] hover:text-[#0F4C4A]"
          >
            <Info size={16} />
          </button>
          <button
            type="button"
            aria-label={`Pilih ${lens.name}`}
            onClick={() => onChoose(lens)}
            className="relative z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#0F4C4A] text-white shadow-sm transition-all hover:bg-[#155a57] active:scale-95"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
