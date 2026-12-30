"use client";

import { useExportPurchaseOrder } from "@/app/hooks/usePurchasing";
import Button from "@/components/ui/buttons/Button";
import { useNotify } from "@/components/ui/Notices";
import { getErrorMessage } from "@/lib/errors";
import type { PurchaseOrderExport } from "@/types/Purchasing";

const download = ({ filename, content }: PurchaseOrderExport) => {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export default function ExportButtons({ orderId }: { orderId: number }) {
  const notify = useNotify();
  const exportOrder = useExportPurchaseOrder(orderId);
  const onError = (error: unknown) => notify("error", getErrorMessage(error));

  const copy = async ({ content }: PurchaseOrderExport) => {
    try {
      await navigator.clipboard.writeText(content);
      notify("success", "Pedido copiado al portapapeles");
    } catch {
      notify(
        "error",
        "El navegador no permitió copiar. Descarga el CSV en su lugar.",
      );
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        label="Descargar CSV"
        disabled={exportOrder.isPending}
        onClick={() =>
          exportOrder.mutate(undefined, { onSuccess: download, onError })
        }
      />
      <Button
        label="Copiar"
        aria-label="Copiar el pedido al portapapeles"
        variant="secondary"
        disabled={exportOrder.isPending}
        onClick={() =>
          exportOrder.mutate(undefined, { onSuccess: copy, onError })
        }
      />
    </div>
  );
}
