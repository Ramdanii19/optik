import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/custom-ui/SectionHeading";
import FrameCard from "@/components/custom-ui/FrameCard";
import { frames, type Frame } from "@/features/catalog/data/frames";

export default function SimilarFramesSection({
  currentFrameId,
  similarFrames,
}: {
  currentFrameId: string;
  similarFrames?: Frame[];
}) {
  const displayFrames =
    similarFrames && similarFrames.length > 0
      ? similarFrames.slice(0, 4)
      : frames.filter((frame) => frame.id !== currentFrameId).slice(0, 4);

  return (
    <section className="mt-16 border-t border-gray-100 pt-10">
      <SectionHeading
        eyebrow="REKOMENDASI UNTUK ANDA"
        title="Frame Serupa"
        action={
          <Link
            href="/katalog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-main transition-colors hover:text-accent-amber"
          >
            Lihat Semua Katalog
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {displayFrames.map((frame) => (
          <FrameCard key={frame.id} frame={frame} />
        ))}
      </div>
    </section>
  );
}
