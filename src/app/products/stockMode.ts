import { isPreorder, type SaleDates } from "@/lib/dates";

export type StockMode = "STOCK" | "QUOTA" | "EXTRAS";

export const STOCK_LABELS: Record<StockMode, string> = {
  STOCK: "Stock",
  QUOTA: "Cupo de preventa",
  EXTRAS: "Stock (solo extras)",
};

/** Sin fecha de corte, la preventa abierta no tiene efecto: se vende por cupo. */
export const stockMode = (
  dates: SaleDates,
  openPreorder: boolean,
): StockMode => {
  if (!isPreorder(dates)) return "STOCK";
  return openPreorder && dates.preorderClosesAt !== null ? "EXTRAS" : "QUOTA";
};
