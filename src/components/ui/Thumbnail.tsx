import Image from "next/image";

interface ThumbnailProps {
  url: string | undefined;
  alt: string;
}

/** `unoptimized`: las imágenes ya las sirve el bucket público de Supabase. */
export default function Thumbnail({ url, alt }: ThumbnailProps) {
  if (!url) {
    return (
      <span className="flex h-24 w-16 shrink-0 items-center justify-center rounded bg-gray-200 text-center text-xs text-gray-600">
        Sin imagen
      </span>
    );
  }
  return (
    <Image
      unoptimized
      src={url}
      alt={alt}
      width={64}
      height={96}
      className="h-24 w-16 shrink-0 rounded object-cover"
    />
  );
}
