import {
  FlaskConical,
  Glasses,
  ScanFace,
  Truck,
} from "lucide-react";

const featureHighlights = [
  {
    title: "FACE MATCH",
    description:
      "Analisis bentuk wajah untuk kurasi frame yang benar-benar serasi.",
    icon: ScanFace,
    iconStyle: "bg-surface-tint text-main",
  },
  {
    title: "FRAME PILIHAN",
    description:
      "Koleksi titanium ultraringan dan aset berkelas untuk kenyamanan harian.",
    icon: Glasses,
    iconStyle: "bg-primary-mint/15 text-main",
  },
  {
    title: "LENSA BERKUALITAS",
    description: "Dikerjakan sesuai ukuran yang dikonfirmasi petugas optik.",
    icon: FlaskConical,
    iconStyle: "bg-accent-gold/10 text-accent-amber",
  },
  {
    title: "PANTAU PESANAN",
    description: "Ikuti setiap tahap pesanan hingga kacamata tiba.",
    icon: Truck,
    iconStyle: "bg-primary-dark/10 text-primary-dark",
  },
];

export default function FeatureHighlightsSection() {
  return (
    <section
      aria-label="Keunggulan layanan Optik ABC"
      className="relative z-20 px-5 pb-6 sm:px-8 lg:px-10"
    >
      <div className="-mt-8 grid gap-2 rounded-2xl border border-white/80 bg-white p-3 shadow-xl shadow-black/10 sm:-mt-6 sm:grid-cols-2 sm:gap-3 sm:p-4 lg:-mt-3 lg:grid-cols-4 lg:gap-0">
        {featureHighlights.map(
          ({ title, description, icon: Icon, iconStyle }) => (
            <article
              className="flex items-center gap-3 rounded-xl px-2 py-2 lg:border-r lg:border-border-light lg:px-4 lg:last:border-r-0"
              key={title}
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="text-xs font-bold tracking-wide text-ink">
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {description}
                </p>
              </div>
            </article>
          ),
        )}
      </div>
    </section>
  );
}
