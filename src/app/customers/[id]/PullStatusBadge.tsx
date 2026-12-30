import Badge, { type BadgeTone } from "@/components/ui/Badge";
import type { PullStatus } from "@/types/PullList";

const STATUSES: Record<PullStatus, { label: string; tone: BadgeTone }> = {
  TO_PAY: { label: "Por pagar", tone: "yellow" },
  PAYING: { label: "Pago sin confirmar", tone: "yellow" },
  PAID: { label: "Pagado", tone: "green" },
  RESERVED: { label: "Apartado", tone: "blue" },
  SKIPPED: { label: "Omitido", tone: "gray" },
  MISSED: { label: "No se pagó a tiempo", tone: "red" },
};

export default function PullStatusBadge({ status }: { status: PullStatus }) {
  return <Badge {...STATUSES[status]} />;
}
