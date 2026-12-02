"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Frame } from "@/features/catalog/data/frames";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function FrameCard({ frame }: { frame: Frame }) {
  const [favorite, setFavorite] = useState(false);
  const href = `/katalog/${frame.id}`;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#e2e8e7] bg-white p-4 transition-all duration-300 hover:border-[#0F4C4A]/30 hover:shadow-lg">
      <div>
        <Link
          href={href}
          className="relative mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#ecf4f2] p-2"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={frame.image}
            alt={frame.name}
            className="h-full w-full scale-125 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.3]"
          />
        </Link>
        <div className="space-y-1">
          <Link href={href}>
            <h3 className="text-[17px] font-bold tracking-tight text-[#141d1c] transition-colors group-hover:text-[#0F4C4A]">
              {frame.name}
            </h3>
          </Link>
          <p className="line-clamp-1 text-xs leading-relaxed text-[#7a8785]">{frame.description}</p>
          <div className="flex items-center gap-2 pt-1 text-[11px] font-medium text-[#0F4C4A]">
            <span>Cocok: {frame.faceShapes.join(", ")}</span>
            <span className="text-[#7a8785]/40">•</span>
            <span className="text-[#7a8785]">{frame.size}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#f0f4f3] pt-4">
        <div className="rounded-full bg-[#111817] px-3.5 py-1.5 text-xs font-bold tracking-tight text-white shadow-sm">
          {rupiah.format(frame.price)}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Favorit"
            onClick={() => setFavorite((v) => !v)}
            className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white shadow-sm transition-all ${
              favorite
                ? "border-red-400 text-red-500"
                : "border-[#d8e2e0] text-[#111817] hover:border-red-400 hover:text-red-500"
            }`}
          >
            <Heart size={16} fill={favorite ? "currentColor" : "none"} />
          </button>
          <Link
            href={href}
            aria-label={`Lihat detail ${frame.name}`}
            title="Lihat detail dan lensa"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F4C4A] text-white shadow-sm transition-all hover:bg-[#155a57] active:scale-95"
          >
            <ShoppingBag size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}