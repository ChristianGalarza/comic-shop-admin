import { notFound } from "next/navigation";
import PurchaseDetail from "./PurchaseDetail";

export default async function PurchasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  return <PurchaseDetail id={Number(id)} />;
}
