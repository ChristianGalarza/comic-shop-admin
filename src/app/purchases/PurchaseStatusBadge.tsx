import Badge from "@/components/ui/Badge";

export default function PurchaseStatusBadge({
  closedAt,
}: {
  closedAt: string | null;
}) {
  return closedAt ? (
    <Badge label="Cerrado" tone="gray" />
  ) : (
    <Badge label="Por recibir" tone="yellow" />
  );
}
