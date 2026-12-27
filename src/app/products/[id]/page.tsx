import { notFound } from "next/navigation";
import ProductEditor from "./ProductEditor";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  return <ProductEditor id={Number(id)} />;
}
