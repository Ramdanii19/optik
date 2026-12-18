import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MeasureRule from "@/components/custom-ui/MeasureRule";

const shapeResults = [
  { label: "Oval", confidence: 86 },
  { label: "Lonjong", confidence: 9 },
];

export default function FaceMatchSection() {
  return (
    <section
      aria-labelledby="face-match-heading"
      className="scroll-mt-24 border-t border-border-light bg-page px-5 py-20 sm:px-8 lg:px-10 lg:py-24"
      id="face-match"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="max-w-[32rem]">
          <p className="flex items-center gap-3 text-[13px] leading-5 text-subtle">
            <MeasureRule className="text-subtle/70" width={32} />
            Face Match
          </p>
          <h2
            className="mt-3 font-display text-[32px] font-normal leading-[1.1] tracking-[-0.01em] text-ink sm:text-[44px] sm:tracking-[-0.02em]"
            id="face-match-heading"
          >
            Bingung memilih frame? Mulai dari bentuk wajahmu
          </h2>
          <p className="mt-5 text-[17px] leading-7 text-ink-secondary">
            Unggah satu foto. Face Match membaca proporsi wajahmu, oval, bulat,
            persegi atau hati, lalu menampilkan frame yang serasi dari koleksi
            kami.
          </p>
          <Link
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-[10px] bg-main px-5 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-[background-color,transform] duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main active:scale-[0.98]"
            href="/face-match"
          >
            Coba Face Match
            <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
          </Link>
        </div>

        <FaceMatchPreview />
      </div>
    </section>
  );
}

function FaceMatchPreview() {
  return (
    <figure
      aria-label="Contoh hasil Face Match"
      className="grid gap-3 rounded-[20px] border border-border-light bg-surface p-3 shadow-[0_8px_24px_rgba(31,27,22,0.06)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-raised">
        <Image
          alt="Foto wajah dengan garis proporsi hasil analisis Face Match"
          className="object-cover"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
          src="/image/face-match.jpg"
        />
        <span className="absolute bottom-3 left-3 rounded-md bg-ink/75 px-2 py-1 text-xs leading-4 text-white">
          Foto contoh
        </span>
      </div>

      <div className="flex flex-col p-3 sm:p-5">
        <figcaption className="text-[13px] leading-5 text-subtle">
          Hasil Face Match
        </figcaption>

        <dl className="mt-4 grid gap-4">
          {shapeResults.map((result, index) => (
            <div key={result.label}>
              <div className="flex items-baseline justify-between gap-3">
                <dt
                  className={
                    index === 0
                      ? "font-display text-[32px] leading-none text-ink"
                      : "text-[15px] leading-6 text-ink-secondary"
                  }
                >
                  {result.label}
                </dt>
                <dd className="text-[13px] tabular-nums text-subtle">
                  {result.confidence}%
                </dd>
              </div>
              <div className="mt-2 h-1 rounded-full bg-surface-raised">
                <div
                  className={`h-1 rounded-full ${index === 0 ? "bg-main" : "bg-subtle/40"}`}
                  style={{ width: `${result.confidence}%` }}
                />
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-6 border-t border-border-light pt-5">
          <p className="text-[13px] leading-5 text-subtle">Frame yang cocok</p>

          <div className="mt-3 flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-raised">
              <Image
                alt="Frame Kudus Titanium Light"
                className="object-cover"
                fill
                sizes="64px"
                src="/image/frames/Kudus Titanium Light.jpg"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium leading-6 text-ink">
                Kudus Titanium Light
              </p>
              <p className="text-[13px] leading-5 text-ink-secondary">
                Titanium murni · 8,2 g
              </p>
            </div>
            <p className="text-[15px] tabular-nums text-ink">Rp690.000</p>
          </div>

          <div className="mt-4 flex items-end gap-3 text-subtle">
            <MeasureRule className="text-subtle/70" width={96} />
            <p className="text-xs leading-4 tabular-nums">
              <span className="text-ink-secondary">49</span> lensa ·{" "}
              <span className="text-ink-secondary">19</span> bridge ·{" "}
              <span className="text-ink-secondary">142</span> gagang, mm
            </p>
          </div>

          <p className="mt-5 text-[13px] leading-5 text-subtle">
            + 4 frame lain untuk wajah oval
          </p>
        </div>
      </div>
    </figure>
  );
}
