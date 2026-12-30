import Thumbnail from "@/components/ui/Thumbnail";
import type { FocLine, PurchaseOrderLine } from "@/types/Purchasing";

export default function VariantCell({
  line,
}: {
  line: FocLine | PurchaseOrderLine;
}) {
  return (
    <div className="flex items-center gap-3">
      <Thumbnail url={line.imageUrl ?? undefined} alt="" />
      <div>
        <p className="font-semibold">{line.title}</p>
        <p className="text-sm">{line.variantName}</p>
        <p className="text-sm text-gray-600">{line.code}</p>
      </div>
    </div>
  );
}
