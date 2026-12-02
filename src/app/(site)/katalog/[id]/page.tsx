import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    title: frame ? `${frame.name} | Optik ABC` : "Frame tidak ditemukan | Optik ABC",
    description: frame?.description,
  };
}

async function FrameDetail({ params }: Props) {
  const { id } = await params;
  const frame = getFrameById(id);
  if (!frame) notFound();
  return <FrameDetailContent frame={frame} />;
}

export default function FrameDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <FrameDetail params={params} />
    </Suspense>
  );
}