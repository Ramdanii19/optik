"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Eye, Glasses, X } from "lucide-react";
import type { LensType } from "@/features/lens/data/lenses";

export type OrderRoute = "/lensa/pesan" | "/lensa/paket";

interface LensOrderOptionsDialogProps {
  lens: LensType | null;
  onClose: () => void;
  onSelect: (route: OrderRoute, lens: LensType) => void;
}

const orderOptions = [
  {
    route: "/lensa/pesan",
    title: "Pesan lensa saja",
    description:
      "Sudah punya frame? Pesan lensanya saja. Lensa dikirim bulat untuk dipotong dan dipasang di optik pilihan Anda.",
    icon: Eye,
  },
  {
    route: "/lensa/paket",
    title: "Pilih frame + lensa",
    description:
      "Pilih frame baru beserta lensanya. Lensa akan dipotong dan dipasang setelah pemeriksaan optik.",
    icon: Glasses,
  },
] as const;

export default function LensOrderOptionsDialog({
  lens,
  onClose,
  onSelect,
}: LensOrderOptionsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lens && !dialog.open) {
      dialog.showModal();
    } else if (!lens && dialog.open) {
      dialog.close();
    }
  }, [lens]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lens-order-options-title"
      aria-describedby="lens-order-options-description"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-transparent p-4 backdrop:bg-[#072D2C]/55"
    >
      {lens && (
        <div className="flex min-h-full items-center justify-center">
          <section className="w-full max-w-lg rounded-2xl border border-[#e2e8e7] bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0F4C4A]">
                  PILIH CARA PESAN
                </p>
                <h2
                  id="lens-order-options-title"
                  className="mt-1 font-serif text-2xl font-bold text-[#1C2524]"
                >
                  Bagaimana Anda ingin melanjutkan?
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup pilihan pemesanan"
                onClick={onClose}
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#d8e2e0] text-[#5E6866] transition-colors hover:bg-[#ecf4f2] hover:text-[#0F4C4A]"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <p
              id="lens-order-options-description"
              className="mt-2 text-sm leading-relaxed text-[#5E6866]"
            >
              Lensa{" "}
              <span className="font-semibold text-[#1C2524]">{lens.name}</span>{" "}
              siap dipesan. Pilih salah satu opsi berikut:
            </p>

            <div className="mt-5 grid gap-3">
              {orderOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.route}
                    type="button"
                    onClick={() => onSelect(option.route, lens)}
                    className="group flex w-full items-center gap-4 rounded-xl border border-[#e2e8e7] bg-white p-4 text-left transition-colors hover:border-[#0F4C4A]/50 hover:bg-[#f8faf9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C4A]"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#ecf4f2] text-[#0F4C4A] transition-colors group-hover:bg-[#0F4C4A] group-hover:text-white">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-[#1C2524]">
                        {option.title}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-[#5E6866]">
                        {option.description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-[#0F4C4A] transition-transform group-hover:translate-x-0.5"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </dialog>
  );
}
