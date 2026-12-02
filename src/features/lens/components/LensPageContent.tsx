
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  Glasses,
  Info,
  Minus,
  MonitorSmartphone,
  Plus,
  Sun,
} from "lucide-react";
import {
  faqs,
  lensTypes,
  type LensType,
} from "@/features/lens/data/lenses";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const icons = {
  eye: Eye,
  devices: MonitorSmartphone,
  sun: Sun,
};

// Komponen kartu lensa
function LensCard({
  lens,
  onChoose,
}: {
  lens: LensType;
  onChoose: (lens: LensType) => void;
}) {
  const [showInfo, setShowInfo] = useState(false);
  const Icon = icons[lens.icon];
  const amber = lens.tone === "amber";

  return (
    <article className="flex flex-col rounded-2xl border border-[#E4DFD5] bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative flex aspect-[4/3] items-center justify-center rounded-xl bg-[#ecf4f2]">
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#1C2524]">
          {lens.badge}
        </span>

        <span className="flex size-20 items-center justify-center rounded-full bg-white/80 shadow-inner">
          <Icon
            className={
              amber
                ? "size-8 text-amber-700"
                : "size-8 text-[#0F4C4A]"
            }
          />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <h3 className="text-base font-bold text-[#1C2524]">
          {lens.name}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-[#6b7473]">
          {lens.description}
        </p>

        <span
          className={`mt-3 w-fit rounded-md px-2 py-1 text-[10px] font-semibold ${
            amber
              ? "bg-amber-50 text-amber-800"
              : "bg-[#ecf4f2] text-[#0F4C4A]"
          }`}
        >
          Cocok: {lens.suitable}
        </span>

        {showInfo && (
          <p className="mt-3 rounded-lg bg-[#f5f1e8] p-2.5 text-[11px] leading-relaxed text-[#4b5756]">
            Harga yang tercantum hanya untuk lensa.
            Jenis lensa final dipilih di langkah kedua
            pemesanan.
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[#f0f4f3] pt-4">
          <span className="rounded-full bg-[#111817] px-3.5 py-1.5 text-xs font-bold text-white">
            {rupiah.format(lens.price)}
          </span>

          <div className="flex items-center gap-2">
            {/* Tombol informasi lensa */}
            <button
              type="button"
              aria-label={`Info ${lens.name}`}
              aria-expanded={showInfo}
              onClick={() => setShowInfo((v) => !v)}
              className="flex size-8 items-center justify-center rounded-full bg-[#ecf4f2] text-[#0F4C4A] transition-colors hover:bg-[#dcebe7]"
            >
              <Info size={15} />
            </button>

            {/* Tombol pilih lensa */}
            <button
              type="button"
              aria-label={`Pilih ${lens.name}`}
              onClick={() => onChoose(lens)}
              className="flex size-8 items-center justify-center rounded-full bg-[#0F4C4A] text-white shadow-sm transition-all hover:bg-[#155a57] active:scale-95"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// Halaman utama lensa
export default function LensPageContent() {
  const router = useRouter();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imageError, setImageError] = useState(false);

  // Navigasi ke halaman pemesanan
  function handleChooseLens(lens: LensType) {
    router.push(
      `/lensa/pesan?jenis=${encodeURIComponent(lens.name)}`
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1e8] pb-20 pt-28">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">

        {/* HERO SECTION */}
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            {/* Breadcrumb */}
            <nav className="mb-6 flex items-center gap-2 text-xs text-[#6b7473]">
              <Link
                href="/"
                className="hover:text-[#0F4C4A]"
              >
                Beranda
              </Link>

              <span>/</span>

              <span className="font-medium text-[#1C2524]">
                Lensa
              </span>
            </nav>

            {/* Judul */}
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-[#1C2524] sm:text-5xl">
              Ganti lensa kacamata Anda
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#4b5756] sm:text-base">
              Sudah punya frame? Pesan lensa baru sesuai
              resep Anda. Lensa dikirim bulat, siap
              dipasang di optik pilihan Anda.
            </p>

            {/* Tombol pemesanan */}
            <div className="mt-7 flex flex-wrap gap-3">

              {/* Pesan lensa saja */}
              <Link
                href="/lensa/pesan"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0F4C4A] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#155a57]"
              >
                <Eye size={16} />
                Pesan lensa saja
              </Link>

              {/* Pilih frame dan lensa */}
              <Link
                href="/katalog"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E4DFD5] bg-white px-5 text-sm font-semibold text-[#1C2524] transition-colors hover:bg-[#faf8f3]"
              >
                <Glasses size={16} />
                Pilih frame + lensa
              </Link>
            </div>

            {/* Link katalog */}
            <p className="mt-6 text-xs text-[#6b7473]">
              Hanya ingin membeli frame?{" "}
              <Link
                href="/katalog"
                className="font-semibold text-[#0F4C4A] underline underline-offset-2"
              >
                Buka Katalog Frame
              </Link>
            </p>
          </div>

          {/* Gambar hero */}
          <div className="overflow-hidden rounded-2xl shadow-lg">
            {!imageError ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="https://lh3.googleusercontent.com/aida/ALJJyrAemUXyL03lArEamVFARRS6gg_k7evImVn2lsGvUGdSbzxbgLzaS2hjgab-DRf5tl4KkkOZLVRFf6MJEKOa5mVLDAZqjTNprSCUobEN80B1x610NUuuIU0Hf0L-AeU5e4AsiQ2deFkOYkpLEy35qzRl5azCjs4b7AehBhiKwzrjCS8ItH2rf9FBcX93PObuDWikSi3QJHHvP8DJ6OZMcIsEw6W1Z2IHkGwzePViadiW"
                alt="Lensa kacamata optik presisi"
                className="aspect-[4/3] w-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#dcebe7] p-8">
                <div className="flex size-36 items-center justify-center rounded-full bg-white/70 shadow-inner">
                  <Glasses
                    size={80}
                    strokeWidth={1}
                    className="text-[#0F4C4A]"
                  />
                </div>

                <h2 className="mt-6 text-center font-serif text-2xl font-bold text-[#0F4C4A]">
                  Lensa Kacamata Presisi
                </h2>

                <p className="mt-2 text-center text-sm text-[#4b5756]">
                  Kenyamanan penglihatan sesuai resep Anda.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* INFORMASI PEMESANAN */}
        <div className="mt-10 flex items-start gap-3 rounded-xl border border-[#E4DFD5] bg-[#efe9dc] p-4 text-xs leading-relaxed text-[#4b5756]">
          <Info
            size={16}
            className="mt-0.5 shrink-0 text-[#0F4C4A]"
          />

          <p>
            <strong>Khusus pemesanan Lensa Saja:</strong>{" "}
            Lensa dikirim bulat belum dipotong.
            Pemotongan dan pemasangan ke frame dilakukan
            di optik pilihan Anda. (Jika pesan Paket
            Frame + Lensa, lensa sudah dipotong presisi
            dan siap pakai).
          </p>
        </div>

        {/* JENIS LENSA */}
        <section
          className="mt-16 scroll-mt-28"
          id="jenis-lensa"
        >
          <h2 className="font-serif text-3xl font-bold text-[#1C2524]">
            Jenis Lensa
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {lensTypes.map((lens) => (
              <LensCard
                key={lens.id}
                lens={lens}
                onChoose={handleChooseLens}
              />
            ))}
          </div>

          <p className="mt-4 text-xs text-[#6b7473]">
            Jenis lensa dipilih di langkah kedua.
          </p>
        </section>

        {/* FAQ SECTION */}
        <section className="mt-20 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl font-bold leading-tight text-[#1C2524] sm:text-4xl">
              Ada pertanyaan? Kami siap membantu.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#4b5756]">
              Punya pertanyaan seputar pemesanan lensa
              saja, resep kacamata, atau pemasangan ke
              frame lama Anda? Temukan jawabannya di sini.
            </p>
          </div>

          <div>
            {faqs.map((faq, i) => {
              const open = openFaq === i;

              return (
                <div
                  key={faq.question}
                  className="border-b border-[#E4DFD5] py-5"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setOpenFaq(open ? null : i)
                    }
                    className="group flex w-full items-center justify-between text-left"
                  >
                    <span className="pr-4 text-base font-semibold text-[#1C2524] transition-colors group-hover:text-[#0F4C4A]">
                      {faq.question}
                    </span>

                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#ecf4f2] text-[#1C2524] transition-colors group-hover:bg-[#0F4C4A] group-hover:text-white">
                      {open ? (
                        <Minus size={14} />
                      ) : (
                        <Plus size={14} />
                      )}
                    </span>
                  </button>

                  {open && (
                    <p className="mt-3 text-sm leading-relaxed text-[#4b5756]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </main>
  );
}
