const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ACCEPTED_IMAGE_EXTENSION = /\.(jpe?g|png|webp)$/i;

export const FACE_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

/** Mengembalikan pesan error, atau null jika foto bisa dipakai. */
export function validateFacePhoto(file: File): string | null {
  const hasSupportedType =
    ACCEPTED_IMAGE_TYPES.has(file.type) || ACCEPTED_IMAGE_EXTENSION.test(file.name);

  if (!hasSupportedType) return "Pilih foto berformat JPG, PNG, atau WEBP.";
  if (file.size === 0) return "File foto kosong. Pilih file lain.";
  if (file.size > MAX_FILE_SIZE) return "Ukuran foto maksimal 8 MB.";
  return null;
}
