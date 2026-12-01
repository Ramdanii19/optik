"use client";

import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Pause,
  Play,
  Star,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

const reviews = [
  {
    name: "Dimas Arya",
    initials: "DA",
    city: "Semarang",
    product: "Sekar Titanium S3",
    rating: 5,
    quote:
      "Awalnya ragu memilih frame online. Setelah mencoba Face Match, rekomendasinya terasa pas dan frame-nya nyaman dipakai seharian.",
  },
  {
    name: "Nadia Kirana",
    initials: "NK",
    city: "Jakarta Selatan",
    product: "Kalimaya 2210",
    rating: 5,
    quote:
      "Proses konsultasinya jelas dan membantu. Lensa terasa nyaman saat bekerja di depan layar, sementara frame-nya ringan.",
  },
  {
    name: "Hendra Wijaya",
    initials: "HW",
    city: "Surabaya",
    product: "Bromo 540 Matte Black",
    rating: 5,
    quote:
      "Pilihan frame-nya banyak dan timnya sabar menjelaskan bahan serta model. Saya jadi lebih mudah menentukan pilihan.",
  },
  {
    name: "Rani Putri",
    initials: "RP",
    city: "Yogyakarta",
    product: "Ayla Classic",
    rating: 5,
    quote:
      "Konsultasi lewat WhatsApp terasa praktis dan responsif. Pesanan dikemas rapi, dan frame yang datang nyaman dipakai.",
  },
  {
    name: "Fajar Maulana",
    initials: "FM",
    city: "Bandung",
    product: "Nusa Light 08",
    rating: 4.5,
    quote:
      "Akhirnya menemukan bentuk frame yang cocok untuk kerja dan kegiatan sehari-hari. Proses memilihnya juga terasa menyenangkan.",
  },
];

function getCardOffset(track: HTMLDivElement, card: Element) {
  return (
    track.scrollLeft +
    card.getBoundingClientRect().left -
    track.getBoundingClientRect().left
  );
}

function getScrollStep(track: HTMLDivElement) {
  const firstCard = track.children.item(0);
  const secondCard = track.children.item(1);

  if (!firstCard || !secondCard) {
    return 0;
  }

  return getCardOffset(track, secondCard) - getCardOffset(track, firstCard);
}

function getLoopDistance(track: HTMLDivElement) {
  const firstCard = track.children.item(0);
  const firstDuplicate = track.children.item(reviews.length);

  if (!firstCard || !firstDuplicate) {
    return 0;
  }

  return getCardOffset(track, firstDuplicate) - getCardOffset(track, firstCard);
}

export default function TestimonialsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const moveNext = useCallback(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const step = getScrollStep(track);
    const loopDistance = getLoopDistance(track);

    if (loopDistance <= 0 || step <= 0) {
      return;
    }

    track.scrollLeft = (track.scrollLeft + step) % loopDistance;
  }, []);

  const movePrevious = useCallback(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const step = getScrollStep(track);
    const loopDistance = getLoopDistance(track);

    if (loopDistance <= 0 || step <= 0) {
      return;
    }

    const current = track.scrollLeft % loopDistance;
    track.scrollLeft = (current - step + loopDistance) % loopDistance;
  }, []);

  const handleScroll = useCallback(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (let index = 0; index < track.children.length; index++) {
      const card = track.children.item(index);

      if (!card) {
        continue;
      }

      const distance = Math.abs(getCardOffset(track, card) - track.scrollLeft);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index % reviews.length;
      }
    }

    setActiveIndex((current) =>
      current === nearestIndex ? current : nearestIndex,
    );
  }, []);

  useEffect(() => {
    window.addEventListener("resize", handleScroll);

    return () => window.removeEventListener("resize", handleScroll);
  }, [handleScroll]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    if (event.pointerType === "mouse") {
      const track = event.currentTarget;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startScrollLeft: track.scrollLeft,
      };
      track.setPointerCapture(event.pointerId);
    }

    setIsDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;

    if (drag && drag.pointerId === event.pointerId) {
      event.currentTarget.scrollLeft =
        drag.startScrollLeft - (event.clientX - drag.startX);
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget;

    if (dragRef.current?.pointerId === event.pointerId) {
      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }

      dragRef.current = null;
    }

    setIsDragging(false);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = (event: MediaQueryList | MediaQueryListEvent) =>
      setIsPaused(event.matches);

    updateMotionPreference(mediaQuery);
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (isPaused || isDragging) {
      return;
    }

    const track = trackRef.current;

    if (!track) {
      return;
    }

    let animationFrameId = 0;
    let previousTime = 0;

    const animate = (time: number) => {
      if (previousTime > 0) {
        const loopDistance = getLoopDistance(track);

        if (loopDistance > 0) {
          const current = track.scrollLeft % loopDistance;
          track.scrollLeft = (current + (time - previousTime) * 0.024) % loopDistance;
        }
      }

      previousTime = time;
      animationFrameId = window.requestAnimationFrame(animate);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => window.cancelAnimationFrame(animationFrameId);
  }, [isDragging, isPaused]);

  const averageRating = (
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
  ).toFixed(1);

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-page px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
      id="testimonials"
    >
      <div className="mb-8 flex flex-col gap-6 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
            TESTIMONI
          </p>
          <h2
            className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            id="testimonials-heading"
          >
            Cerita Pengguna Kacamata
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Lima contoh ulasan untuk pratinjau tampilan. Ganti dengan ulasan
            pelanggan asli sebelum dipublikasikan.
          </p>
        </div>

        <div className="flex w-fit items-center gap-3 rounded-2xl border border-border-light bg-white px-4 py-3 shadow-sm">
          <div
            aria-label="Rating contoh lima bintang"
            className="flex gap-0.5 text-accent-gold"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                aria-hidden="true"
                className="size-4 fill-current"
                key={index}
              />
            ))}
          </div>
          <div className="border-l border-border-light pl-3">
            <p className="text-sm font-bold text-ink">{averageRating} / 5.0</p>
            <p className="text-[10px] text-muted-foreground">
              Rating contoh · 5 ulasan
            </p>
          </div>
        </div>
      </div>

      <div
        aria-label="Carousel contoh testimoni"
        aria-live="off"
        className={`flex gap-4 overflow-x-auto overscroll-x-contain pb-4 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          isDragging
            ? "cursor-grabbing select-none scroll-auto"
            : "cursor-grab scroll-auto"
        }`}
        id="testimonials-carousel"
        onPointerCancel={handlePointerEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onScroll={handleScroll}
        ref={trackRef}
        role="region"
      >
        {[...reviews, ...reviews].map((review, index) => {
          const reviewIndex = index % reviews.length;
          const isDuplicate = index >= reviews.length;
          const isDarkCard = reviewIndex % 2 === 0;

          return (
            <article
              aria-hidden={isDuplicate}
              aria-label={`Contoh ulasan ${reviewIndex + 1} dari ${reviews.length}`}
              className={`flex min-h-[260px] basis-[84%] shrink-0 flex-col rounded-3xl border p-5 shadow-sm transition-shadow hover:shadow-lg sm:basis-[calc(50%-0.5rem)] sm:p-6 lg:basis-[calc((100%-2rem)/3)] ${
                isDarkCard
                  ? "border-primary-mint/20 bg-gradient-to-br from-primary-dark via-main to-primary-light text-white"
                  : "border-border-light bg-white text-ink"
              }`}
              key={`${review.name}-${index}`}
              role="group"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  aria-label={`${review.rating} dari 5 bintang`}
                  className="flex gap-0.5 text-accent-gold"
                >
                  {Array.from({ length: 5 }, (_, starIndex) => (
                    <Star
                      aria-hidden="true"
                      className="size-4 fill-current"
                      key={starIndex}
                    />
                  ))}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    isDarkCard
                      ? "bg-white/10 text-primary-mint"
                      : "bg-surface-tint text-main"
                  }`}
                >
                  <BadgeCheck aria-hidden="true" className="size-3" />
                  Contoh
                </span>
              </div>

              <blockquote
                className={`mt-4 text-sm italic leading-6 ${
                  isDarkCard ? "text-white/90" : "text-muted-foreground"
                }`}
              >
                “{review.quote}”
              </blockquote>

              <div
                className={`mt-auto flex items-center justify-between gap-3 border-t pt-4 ${
                  isDarkCard ? "border-white/15" : "border-border-light"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isDarkCard
                        ? "border border-white/15 bg-white/10 text-primary-mint"
                        : "border border-accent-gold/15 bg-accent-gold/10 text-accent-amber"
                    }`}
                  >
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{review.name}</p>
                    <p
                      className={`mt-0.5 text-[10px] ${
                        isDarkCard ? "text-white/65" : "text-muted-foreground"
                      }`}
                    >
                      {review.city}
                    </p>
                  </div>
                </div>
                <span
                  className={`max-w-[45%] rounded-lg px-2 py-1 text-right text-[10px] font-semibold leading-4 ${
                    isDarkCard
                      ? "border border-white/15 bg-white/10 text-white/85"
                      : "border border-accent-gold/15 bg-accent-gold/5 text-accent-amber"
                  }`}
                >
                  {review.product}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex justify-center">
        <button
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent-gold/70 px-5 text-xs font-semibold text-primary-dark shadow-sm transition-colors hover:bg-accent-gold sm:text-sm"
          onClick={moveNext}
          type="button"
        >
          Lihat Semua Ulasan (2.400)
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </section>
  );
}
