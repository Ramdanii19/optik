"use client";

import { ImagePlus, Lightbulb, UploadCloud } from "lucide-react";
import {
  type ChangeEvent,
  type DragEvent,
  useRef,
  useState,
} from "react";
import {
  Card,
  CardTitle,
} from "@/components/ui/card";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
]);
const ACCEPTED_IMAGE_EXTENSION = /\.(jpe?g|png|heic|heif)$/i;

interface FaceMatchPhotoUploaderProps {
  onPhotoReady: (file: File) => void;
}

export default function FaceMatchPhotoUploader({
  onPhotoReady,
}: FaceMatchPhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  function selectFile(file: File | undefined) {
    if (!file) return;

    const hasSupportedType =
      ACCEPTED_IMAGE_TYPES.has(file.type) ||
      ACCEPTED_IMAGE_EXTENSION.test(file.name);

    if (!hasSupportedType) {
      setFileError("Pilih foto berformat JPG, PNG, atau HEIC.");
      return;
    }

    if (file.size === 0) {
      setFileError("File foto kosong. Pilih file lain.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError("Ukuran foto maksimal 10 MB.");
      return;
    }

    setFileError(null);
    onPhotoReady(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    selectFile(event.dataTransfer.files[0]);
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-mint">
          Atau unggah foto
        </p>
        <Card className="gap-0 rounded-2xl border border-white/10 bg-white/10 p-3 text-white shadow-xl shadow-black/10 ring-0 backdrop-blur-md sm:p-4">
          <div>
            <input
              accept="image/jpeg,image/png,image/heic,image/heif"
              aria-label="Pilih foto wajah"
              className="sr-only"
              onChange={handleInputChange}
              ref={fileInputRef}
              type="file"
            />
            <div
              className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-accent-gold/60 bg-primary-dark/35 px-3 py-3 text-center"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
            >
              <span className="mb-2 flex size-9 items-center justify-center rounded-full bg-accent-gold/15 text-accent-gold">
                <ImagePlus aria-hidden="true" className="size-5" />
              </span>
              <CardTitle className="text-xs font-bold text-white">
                Sudah punya foto?
              </CardTitle>
              <p className="mt-1.5 max-w-[240px] text-[10px] leading-4 text-white/75">
                Foto wajah dari depan, JPG, PNG, atau HEIC hingga 10 MB.
              </p>
              <button
                className="mt-3 inline-flex min-h-9 w-full max-w-[220px] items-center justify-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-primary-dark transition-colors hover:bg-primary-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                <UploadCloud aria-hidden="true" className="size-4" />
                Unggah Foto
              </button>
            </div>
            {fileError && (
              <p
                className="mt-3 rounded-lg bg-red-950/60 px-3 py-2 text-xs leading-5 text-red-100"
                role="alert"
              >
                {fileError}
              </p>
            )}
          </div>
        </Card>
      </div>

      <Card className="gap-0 rounded-xl border border-accent-gold/25 bg-accent-gold/10 p-2.5 text-white ring-0">
        <div className="flex gap-2">
          <Lightbulb
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-accent-gold"
          />
          <p className="text-[10px] leading-4 text-white/80">
            Lepas kacamata dan pilih cahaya yang merata.
          </p>
        </div>
      </Card>
    </div>
  );
}
