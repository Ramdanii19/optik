import { Suspense } from "react";
import type { Metadata } from "next";
import FrameDetailContent from "@/features/catalog/components/FrameDetailContent";
import { frames, getFrameById } from "@/features/catalog/data/frames";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return frames.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const frame = getFrameById(id);
  return {
    title: frame ? `${frame.name} | Optik ABC` : "Detail Frame | Optik ABC",
    description:
      frame?.description ??
      "Lihat spesifikasi teknis, ulasan pelanggan, dan pilihan lensa untuk frame Optik ABC.",
  };
}

async function FrameDetail({ params }: Props) {
  const { id } = await params;
  const initialFrame = getFrameById(id) ?? null;
  return <FrameDetailContent frameId={id} initialFrame={initialFrame} />;
}

export default function FrameDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <FrameDetail params={params} />
    </Suspense>
  );
}
