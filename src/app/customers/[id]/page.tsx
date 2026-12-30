import { notFound } from "next/navigation";
import CustomerDetail from "./CustomerDetail";

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  // Con otro `key` al vincular: los formularios no heredan datos del cliente anterior.
  return <CustomerDetail key={id} id={id} />;
}
