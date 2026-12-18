"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FaceMatchCamera from "@/features/face-match/components/FaceMatchCamera";
import FaceMatchPhotoGuide, {
  FaceMatchHeading,
} from "@/features/face-match/components/FaceMatchPhotoGuide";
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
          className="min-h-screen bg-page px-5 pb-20 pt-28 text-ink sm:px-8 lg:px-10"
        >
          <div className="mx-auto max-w-[1440px]">
            <FaceMatchRecommendations
              key={selectedPhoto.previewUrl}
              onScanAnother={scanAnotherPhoto}
              photoFile={selectedPhoto.file}
              photoUrl={selectedPhoto.previewUrl}
            />
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="face-match-title"
          className="bg-page px-5 pb-20 pt-28 text-ink sm:px-8 lg:px-10 lg:pt-32"
        >
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:grid-rows-[1fr_auto_1fr] lg:gap-x-20 lg:gap-y-10">
            <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
              <FaceMatchHeading />
            </div>
            <div className="lg:col-start-2 lg:row-span-3 lg:row-start-1">
              <FaceMatchCamera onPhotoReady={handlePhotoReady} />
            </div>
            <div className="lg:col-start-1 lg:row-start-2">
              <FaceMatchPhotoGuide />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
