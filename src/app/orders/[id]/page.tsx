import { notFound } from "next/navigation";
import OrderDetail from "./OrderDetail";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  return <OrderDetail id={Number(id)} />;
}
