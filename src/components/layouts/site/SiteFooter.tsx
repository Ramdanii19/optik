import Image from "next/image";
import Link from "next/link";
import { MapPin, MessageCircle } from "lucide-react";

const collectionLinks = [
  { label: "Kacamata pria", href: "/katalog" },
  { label: "Kacamata wanita", href: "/katalog" },
  { label: "Titanium ringan", href: "/katalog" },
  { label: "Bulat & retro", href: "/katalog" },
  { label: "Sunglasses polarized", href: "/katalog" },
  { label: "Lensa BlueChromic & UV400", href: "/lensa" },
];

const serviceLinks = [
  { label: "Face Match", href: "/face-match" },
  { label: "Pesan lensa saja", href: "/lensa/pesan" },
  { label: "Paket frame + lensa", href: "/lensa/paket" },
  { label: "Cek status pesanan", href: "/pesanan" },
  { label: "Panduan ukuran & PD", href: "/lensa" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-primary-dark text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-16 sm:px-8 lg:px-10">
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <Link
              aria-label="Optik ABC, beranda"
              className="flex w-fit items-center gap-3"
              href="/"
            >
              <Image
                alt=""
                className="h-5 w-10 object-contain"
                height={887}
                src="/logo/logo.png"
                width={1774}
              />
              <span className="text-[17px] font-semibold leading-none">Optik ABC</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-[22px] text-white/65">
              Optik di Semarang yang merakit lensa sesuai resep, mengkurasi frame,
              dan membantu memilih lewat Face Match, didampingi optometris
              bersertifikasi.
            </p>
          </div>

          <FooterLinkColumn heading="Frame & lensa" links={collectionLinks} />

          <FooterLinkColumn heading="Layanan" links={serviceLinks} />

          <section>
            <h2 className="text-sm font-medium text-white">Toko & laboratorium</h2>
            <p className="mt-4 flex gap-3 text-sm leading-[22px] text-white/65">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
              Jl. Pandanaran No.79, Mugassari, Semarang Selatan, Kota Semarang,
              Jawa Tengah 50249
            </p>

            <dl className="mt-5 grid gap-2 border-t border-white/10 pt-5 text-sm leading-[22px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-white/65">Senin–Sabtu</dt>
                <dd className="tabular-nums text-white/90">09.00–20.00 WIB</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-white/65">Minggu & libur</dt>
                <dd className="tabular-nums text-white/90">10.00–17.00 WIB</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-2 text-white/65">
                  <MessageCircle aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
                  WhatsApp refraksi
                </dt>
                <dd>
                  <a
                    className="whitespace-nowrap tabular-nums text-white underline decoration-white/30 underline-offset-4 transition-colors duration-150 hover:decoration-white"
                    href="https://wa.me/6281275001979"
                    rel="noreferrer"
                    target="_blank"
                  >
                    +62 812-7500-1979
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-white/10 pt-6 text-[13px] text-white/50 sm:flex-row sm:justify-between">
          <p>© 2026 Optik ABC · Kacamata79 Semarang</p>
          <p className="flex gap-6">
            <Link className="transition-colors duration-150 hover:text-white" href="/privacy">
              Privasi
            </Link>
            <Link className="transition-colors duration-150 hover:text-white" href="/terms">
              Ketentuan
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

interface FooterLinkColumnProps {
  heading: string;
  links: { label: string; href: string }[];
}

function FooterLinkColumn({ heading, links }: FooterLinkColumnProps) {
  return (
    <section>
      <h2 className="text-sm font-medium text-white">{heading}</h2>
      <ul className="mt-4 grid gap-2">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              className="text-sm leading-[22px] text-white/65 transition-colors duration-150 hover:text-white"
              href={link.href}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
