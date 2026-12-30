import { notFound } from "next/navigation";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { Distributor } from "@/types/Catalog";
import FocDetail from "./FocDetail";

const isDistributor = (value: unknown): value is Distributor =>
  typeof value === "string" && Object.hasOwn(DISTRIBUTOR_LABELS, value);

const isDay = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export default async function FocDatePage({
  params,
  searchParams,
}: {
  params: Promise<{ date: string }>;
  searchParams: Promise<{ distributor?: string | string[] }>;
}) {
  const { date } = await params;
  const { distributor } = await searchParams;
  if (!isDay(date) || !isDistributor(distributor)) notFound();
  return <FocDetail focDate={date} distributor={distributor} />;
}
