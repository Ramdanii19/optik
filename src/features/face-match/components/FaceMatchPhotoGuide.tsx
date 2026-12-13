import { CheckCircle2 } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";

const photoGuidelines = [
  {
    title: "Wajah menghadap lurus",
    description: "Tatap kamera dan jangan menoleh.",
  },
  {
    title: "Rambut tak menutup wajah",
    description: "Pastikan dahi dan rahang terlihat.",
  },
  {
    title: "Cahaya baik, tanpa kacamata",
    description: "Lepas kacamata dan cari cahaya yang merata.",
  },
];

export default function FaceMatchPhotoGuide() {
  return (
    <aside>
      <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-primary-mint">
        Panduan foto ideal
      </p>
      <Card className="gap-0 rounded-2xl border border-white/10 bg-white/10 p-3 text-white shadow-xl shadow-black/10 ring-0 backdrop-blur-md sm:p-4">
        <div className="space-y-2.5">
          {photoGuidelines.map(({ title, description }, index) => (
            <div
              className="flex gap-2 rounded-xl border border-white/5 bg-white/5 p-2.5"
              key={title}
            >
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-mint/20 text-primary-mint">
                <CheckCircle2 aria-hidden="true" className="size-4" />
              </span>
              <div>
                <CardTitle className="text-sm font-bold leading-5 text-white">
                  <span className="sr-only">Langkah {index + 1}: </span>
                  {title}
                </CardTitle>
                <p className="mt-1 text-xs leading-5 text-white/75">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </aside>
  );
}
