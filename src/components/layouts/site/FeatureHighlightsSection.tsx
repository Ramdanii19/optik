const featureHighlights = [
  {
    title: "Face Match",
    description: "Bentuk wajah dibaca dari satu foto, lalu frame dikurasi dari katalog.",
  },
  {
    title: "Frame pilihan",
    description: "Asetat dan titanium murni, mulai 7,8 g untuk dipakai seharian.",
  },
  {
    title: "Lensa sesuai resep",
    description: "Dikerjakan dengan ukuran yang dikonfirmasi petugas optik.",
  },
  {
    title: "Pantau pesanan",
    description: "Ikuti tiap tahap, dari lab lensa sampai kacamata tiba.",
  },
];

export default function FeatureHighlightsSection() {
  return (
    <section
      aria-label="Layanan Optik ABC"
      className="border-b border-border-light bg-page"
    >
      <div className="mx-auto grid max-w-[1440px] gap-x-8 gap-y-6 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
        {featureHighlights.map(({ title, description }) => (
          <article key={title}>
            <h2 className="text-[15px] font-medium leading-6 text-ink">{title}</h2>
            <p className="mt-1 text-sm leading-[22px] text-ink-secondary">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
