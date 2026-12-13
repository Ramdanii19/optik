import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";

import VirtualTryOn from "@/features/catalog/components/VirtualTryOn";

interface TryOnPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function TryOnContent({
  params,
}: TryOnPageProps) {
  const { id } = await params;

  return (
    <VirtualTryOn
      key={id}
      frameId={id}
    />
  );
}

function TryOnLoading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 pt-24">
      <LoaderCircle
        size={36}
        className="animate-spin text-[#0F4C4A]"
      />

      <p className="text-sm font-medium text-slate-500">
        Menyiapkan Virtual Fitting Room...
      </p>
    </div>
  );
}

export default function TryOnPage({
  params,
}: TryOnPageProps) {
  return (
    <Suspense fallback={<TryOnLoading />}>
      <TryOnContent params={params} />
    </Suspense>
  );
}