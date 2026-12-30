"use client";

import Link from "next/link";
import { useState } from "react";
import { useDeleteProduct, useUpdateProduct } from "@/app/hooks/useProducts";
import Button, { buttonClass } from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useNotify } from "@/components/ui/Notices";
import { getErrorMessage } from "@/lib/errors";
import type { AdminProduct } from "@/types/Product";

export default function ProductActions({
  product: { id, title, active },
}: {
  product: AdminProduct;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const notify = useNotify();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const toggleActive = () =>
    updateProduct.mutate(
      { id, body: { active: !active } },
      {
        onSuccess: () =>
          notify("success", `"${title}" ${active ? "desactivado" : "activado"}`),
        onError: (error) => notify("error", getErrorMessage(error)),
      },
    );

  const closeDelete = () => {
    setIsDeleting(false);
    deleteProduct.reset();
  };

  return (
    <div className="flex gap-2">
      <Link href={`/products/${id}`} className={buttonClass("primary", "sm")}>
        Editar
      </Link>
      <Button
        label={active ? "Desactivar" : "Activar"}
        variant="secondary"
        size="sm"
        disabled={updateProduct.isPending}
        onClick={toggleActive}
      />
      <Button
        label="Eliminar"
        variant="danger"
        size="sm"
        onClick={() => setIsDeleting(true)}
      />
      {isDeleting && (
        <ConfirmDialog
          title="Eliminar producto"
          confirmLabel="Eliminar"
          isPending={deleteProduct.isPending}
          error={deleteProduct.error}
          // La fila se desmonta al borrarse, antes de que corra un `onSuccess`.
          onConfirm={() =>
            void deleteProduct.mutateAsync(id).then(
              () => notify("success", `"${title}" eliminado`),
              () => undefined, // el diálogo ya muestra el error
            )
          }
          onClose={closeDelete}
        >
          <p>
            Se borrará <strong>{title}</strong> con todas sus variantes e
            imágenes. No se puede deshacer.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}
