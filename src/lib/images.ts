export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const validateImages = (files: File[]): string | null => {
  for (const file of files) {
    if (!IMAGE_TYPES.includes(file.type)) {
      return `"${file.name}" no es una imagen JPG, PNG o WebP.`;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `"${file.name}" pesa más de 5 MB.`;
    }
  }
  return null;
};
