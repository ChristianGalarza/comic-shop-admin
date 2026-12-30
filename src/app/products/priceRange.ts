import { formatMoney } from "@/lib/money";
import type { AdminVariant } from "@/types/Product";

export const priceRange = (variants: AdminVariant[]) => {
  const prices = variants.map((variant) => variant.priceCents);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatMoney(min)
    : `${formatMoney(min)} – ${formatMoney(max)}`;
};
