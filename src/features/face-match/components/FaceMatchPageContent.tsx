"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FaceMatchCamera from "@/features/face-match/components/FaceMatchCamera";
import FaceMatchPhotoGuide from "@/features/face-match/components/FaceMatchPhotoGuide";
import FaceMatchPhotoUploader from "@/features/face-match/components/FaceMatchPhotoUploader";
import FaceMatchRecommendations from "@/features/face-match/components/FaceMatchRecommendations";

export default function FaceMatchPageContent() {
  const [selectedPhoto, setSelectedPhoto] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (selectedPhoto) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, [selectedPhoto]);

  const handlePhotoReady = useCallback((file: File) => {
    const previewUrl = URL.createObjectURL(file);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = previewUrl;
    setSelectedPhoto({ file, previewUrl });
  }, []);

  const scanAnotherPhoto = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setSelectedPhoto(null);
  }, []);

  return (
    <>
      {selectedPhoto ? (
        <section
          aria-labelledby="face-match-recommendations-title"
          className="min-h-screen bg-surface-tint px-5 pb-12 pt-28 text-ink sm:px-8 sm:pt-32 lg:px-10"
        >
          <FaceMatchRecommendations
            key={selectedPhoto.previewUrl}
            onScanAnother={scanAnotherPhoto}
            photoFile={selectedPhoto.file}
            photoUrl={selectedPhoto.previewUrl}
          />
        </section>
      ) : (
        <section
          aria-labelledby="face-match-title"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-hero-teal px-4 text-white sm:px-8 lg:px-10"
        >
          <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col justify-center">
            <header className="mb-3 text-center sm:mb-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-accent-gold">
                Optik ABC · AI Face Match
              </p>
              <h1
                className="mt-1 font-serif text-xl font-bold leading-tight text-white sm:text-2xl"
                id="face-match-title"
              >
                Temukan Frame Sempurna
              </h1>
            </header>

            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,0.82fr)_minmax(250px,1.1fr)_minmax(0,0.82fr)] md:gap-4 lg:gap-8">
              <div className="order-2 md:order-none">
                <FaceMatchPhotoGuide />
              </div>
              <div className="order-1 md:order-none">
                <FaceMatchCamera onPhotoReady={handlePhotoReady} />
              </div>
              <div className="order-3 md:order-none">
                <FaceMatchPhotoUploader onPhotoReady={handlePhotoReady} />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
