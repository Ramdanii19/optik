import { useState } from "react";
import { Heart } from "lucide-react";
import type { Frame } from "@/features/catalog/data/frames";

export default function FrameGallery({ frame }: { frame: Frame }) {
  const gallery =
    frame.gallery && frame.gallery.length > 0
      ? frame.gallery
      : [{ label: "Tampak depan", src: frame.image }];
  const [active, setActive] = useState(0);
  const [favorite, setFavorite] = useState(false);
  const activeImage = gallery[active] ?? gallery[0];

  return (
    <div className="flex min-w-0 flex-col items-start gap-4 md:flex-row lg:col-span-7">
      <div className="relative flex min-h-[380px] w-full items-center justify-center overflow-hidden rounded-2xl border border-gray-200/80 bg-[#F1EEE6] p-8 shadow-sm sm:min-h-[480px] md:flex-1">
        <button
          type="button"
          aria-label="Simpan ke wishlist"
          aria-pressed={favorite}
          onClick={() => setFavorite((value) => !value)}
          className={`absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-white/90 shadow-sm transition-colors ${
            favorite
              ? "border-red-300 text-red-500"
              : "border-gray-200 text-gray-700 hover:text-red-500"
          }`}
        >
          <Heart size={18} fill={favorite ? "currentColor" : "none"} />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeImage.src}
          alt={`${frame.name} - ${activeImage.label}`}
          className="max-h-[340px] w-full max-w-[430px] object-contain mix-blend-multiply drop-shadow-lg"
        />
      </div>

      {gallery.length > 1 && (
        <div className="flex w-full shrink-0 flex-row gap-3 md:w-[104px] md:flex-col">
          {gallery.map((item, index) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={index === active}
              className={`flex h-20 min-w-0 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 bg-[#F1EEE6] p-2 transition-all md:h-[114px] ${
                index === active
                  ? "border-[#0F4C4A]"
                  : "border-transparent opacity-70 hover:border-gray-300"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.label}
                className="max-h-12 w-auto object-contain mix-blend-multiply"
              />
              <span className="mt-1 max-w-full truncate text-[10px] font-medium text-gray-700">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
