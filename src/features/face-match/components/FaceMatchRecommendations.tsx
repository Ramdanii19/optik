"use client";

import Image from "next/image";
import { Camera, ShieldCheck } from "lucide-react";
import { useState } from "react";
import SectionHeading from "@/components/custom-ui/SectionHeading";
import FrameCard from "@/components/custom-ui/FrameCard";
import { frames } from "@/features/catalog/data/frames";

interface FaceMatchRecommendationsProps {
  fileName: string;
  onScanAnother: () => void;
  photoUrl: string;
}

export default function FaceMatchRecommendations({
  fileName,
  onScanAnother,
  photoUrl,
}: FaceMatchRecommendationsProps) {
  const [previewFailed, setPreviewFailed] = useState(false);
  const recommendedFrames = frames.slice(0, 6);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="self-start rounded-2xl border border-border-light bg-white p-4 shadow-sm lg:sticky lg:top-32">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-tint">
          {!previewFailed ? (
            <Image
              alt="Foto wajah yang dipilih"
              className="object-cover"
              fill
              onError={() => setPreviewFailed(true)}
              sizes="240px"
              src={photoUrl}
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-xs text-muted-foreground">
              Pratinjau foto tidak didukung browser.
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-accent-amber">
            Profil Foto
          </p>
          <h2 className="mt-1 font-serif text-xl font-bold text-primary-dark">
            Belum dianalisis
          </h2>
          <p className="mt-2 break-all text-xs leading-5 text-muted-foreground">
            {fileName}
          </p>
          <p className="mt-3 rounded-lg bg-surface-tint p-3 text-xs leading-5 text-muted-foreground">
            Analisis bentuk wajah dan skor kecocokan otomatis belum tersedia.
          </p>
        </div>

        <button
          className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary/10 px-3 text-xs font-semibold text-primary-dark transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={onScanAnother}
          type="button"
        >
          <Camera aria-hidden="true" className="size-4" />
          Scan Ulang Foto Wajah
        </button>

        <p className="mt-3 flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-accent-amber"
          />
          Foto tetap di perangkat ini dan belum dikirim ke server.
        </p>
      </aside>

      <div className="min-w-0">
        <SectionHeading
          className="mb-4 lg:sticky lg:top-20 lg:z-40 lg:bg-surface-tint lg:py-3 lg:shadow-sm"
          description="Foto berhasil disiapkan. Pilihan berikut berasal dari katalog; belum menggunakan skor kecocokan AI."
          descriptionClassName="w-full"
          eyebrow="REKOMENDASI KURASI FRAME"
          id="face-match-recommendations-title"
          title="Frame yang Cocok untukmu"
          action={
            <span className="text-xs text-muted-foreground">
              Menampilkan {recommendedFrames.length} frame
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {recommendedFrames.map((frame) => (
            <FrameCard frame={frame} key={frame.id} />
          ))}
        </div>
      </div>
    </div>
  );
}
