import Link from "next/link";
import Thumbnail from "@/components/ui/Thumbnail";
import type { AdminProduct } from "@/types/Product";

/** Portada y título; `children` son sus etiquetas. */
export default function ProductCell({
  product: { id, title, variants },
  children,
}: {
  product: AdminProduct;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <Thumbnail
        url={variants.find((v) => v.images.length > 0)?.images[0].url}
        alt=""
      />
      <div>
        <Link
          href={`/products/${id}`}
          className="font-semibold hover:underline"
        >
          {title}
        </Link>
        <div className="mt-1 flex flex-wrap gap-1">{children}</div>
      </div>
    </div>
  );
}
