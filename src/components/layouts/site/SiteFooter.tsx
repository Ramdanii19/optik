import Image from "next/image";
import Link from "next/link";
import {
  AudioLines,
  Camera,
  MapPin,
  MessageCircle,
  Phone,
  UsersRound,
} from "lucide-react";

const collectionLinks = [
  { label: "Kacamata Pria", href: "/#frame" },
  { label: "Kacamata Wanita", href: "/#frame" },
  { label: "Titanium Ringan", href: "/#frame" },
  { label: "Bulat & Retro", href: "/#frame" },
  { label: "Sunglasses Polarized", href: "/#frame" },
  { label: "Lensa BlueChromic & UV400", href: "/#lensa" },
];

const serviceLinks = [
  { label: "AI Face Match Scan", href: "/#face-match", featured: true },
  { label: "Konsultasi Resep Lab", href: "/#lensa" },
  { label: "Garansi Adaptasi 30 Hari", href: "/#lensa" },
  { label: "Cek Status Pesanan", href: "/login" },
  { label: "Panduan Ukuran & PD", href: "/#lensa" },
];

const socialItems = [
  { label: "Instagram", icon: Camera },
  { label: "WhatsApp", icon: MessageCircle },
  { label: "TikTok", icon: AudioLines },
  { label: "Facebook", icon: UsersRound },
];

export default function SiteFooter() {
  return (
    <footer className="bg-gradient-to-r from-primary-dark via-main to-primary-dark text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-3 pt-6 sm:px-7 lg:px-8">
        <div className="grid gap-y-5 gap-x-8 sm:grid-cols-2 md:grid-cols-[1.65fr_0.8fr_0.8fr_1.5fr] md:gap-x-4">
          <div>
            <Link
              aria-label="Optik ABC, beranda"
              className="flex w-fit items-center gap-2"
              href="/"
            >
              <Image
                alt=""
                className="h-4 w-8 object-contain"
                height={887}
                src="/logo/logo.png"
                width={1774}
              />
              <span className="flex flex-col">
                <span                 className="font-serif text-sm font-bold leading-tight tracking-wide text-accent-gold">
                  OPTIK ABC
                </span>
                <span className="text-[8px] font-semibold tracking-wide text-white/75">
                  PRESCRIPTION EYEWEAR &amp; AI MATCH
                </span>
              </span>
            </Link>

            <p className="mt-2.5 max-w-sm text-[10px] leading-[1.5] text-white/80">
              Menghadirkan layanan perakitan lensa presisi, kurasi frame
              desainer, analisis AI Face Match akurat, serta dedikasi optometris
              bersertifikasi selama lebih dari 40 tahun di Semarang.
            </p>

            <div
              aria-label="Media sosial Optik ABC"
              className="mt-2.5 flex items-center gap-1.5"
            >
              {socialItems.map(({ label, icon: Icon }) => (
                <span
                  aria-label={label}
                  className="flex size-5 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/80"
                  key={label}
                  role="img"
                >
                  <Icon aria-hidden="true" className="size-3" />
                </span>
              ))}
            </div>
          </div>

          <FooterLinkColumn heading="KURASI FRAME & LENSA" links={collectionLinks} />

          <FooterLinkColumn heading="FITUR & LAYANAN" links={serviceLinks} />

          <section className="rounded-xl border border-white/15 bg-white/10 p-2.5">
            <h2 className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-white">
              <MapPin aria-hidden="true" className="size-3 shrink-0 text-accent-gold" />
              KLINIK &amp; LABORATORIUM UTAMA
            </h2>
            <p className="mt-1.5 text-[9px] leading-[1.5] text-white/75">
              Jl. Pandanaran No.79, Mugassari, Semarang Selatan, Kota Semarang,
              Jawa Tengah 50249
            </p>

            <div className="my-2 border-t border-white/10" />

            <dl className="grid gap-1 text-[9px] leading-tight">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-white/70">Senin - Sabtu</dt>
                <dd className="font-semibold text-white/90">09.00 - 20.00 WIB</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-white/70">Minggu &amp; Libur</dt>
                <dd className="font-semibold text-white/90">10.00 - 17.00 WIB</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-white/70">
                  <MessageCircle aria-hidden="true" className="size-3 shrink-0" />
                  WhatsApp Layanan Refraksi
                </dt>
                <dd>
                  <a
                    className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-accent-gold transition-colors hover:text-white"
                    href="https://wa.me/6281275001979"
                    rel="noreferrer"
                    target="_blank"
                  >
                    <Phone aria-hidden="true" className="size-3" />
                    +62 812-7500-1979
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="mt-4 border-t border-white/10 pt-2.5 text-center text-[9px] text-white/70">
          © 1979 - 2025 Optik ABC_KACAMATA79 Semarang. Hak Cipta Dilindungi.
        </div>
      </div>
    </footer>
  );
}

interface FooterLinkColumnProps {
  heading: string;
  links: { label: string; href: string; featured?: boolean }[];
}

function FooterLinkColumn({ heading, links }: FooterLinkColumnProps) {
  return (
    <section>
      <h2 className="text-[10px] font-bold tracking-wide text-white">{heading}</h2>
      <ul className="mt-2 grid gap-1">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              className={`inline-flex items-center gap-1 text-[10px] leading-[1.4] transition-colors hover:text-accent-gold ${
                link.featured ? "text-white/90" : "text-white/75"
              }`}
              href={link.href}
            >
              {link.featured && (
                <span aria-hidden="true" className="size-1 rounded-full bg-accent-gold" />
              )}
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
