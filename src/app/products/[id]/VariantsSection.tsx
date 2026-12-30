"use client";

import { useState } from "react";
import { useDeleteVariant, useUpdateVariant } from "@/app/hooks/useProducts";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useNotify } from "@/components/ui/Notices";
import { getErrorMessage } from "@/lib/errors";
import { CONDITION_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import type { AdminProduct, AdminVariant } from "@/types/Product";
import { STOCK_LABELS, stockMode } from "../stockMode";
import VariantForm from "./VariantForm";
import VariantImages from "./VariantImages";

export default function VariantsSection({
  product,
}: {
  product: AdminProduct;
}) {
  // Un solo formulario abierto a la vez: el id de la variante, o "new".
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminVariant | null>(null);
  const notify = useNotify();
  const updateVariant = useUpdateVariant();
  const deleteVariant = useDeleteVariant();
  const isOnlyVariant = product.variants.length === 1;

  const toggleActive = ({ id, name, active }: AdminVariant) =>
    updateVariant.mutate(
      { id, body: { active: !active } },
      {
        onSuccess: () =>
          notify(
            "success",
            `Variante "${name}" ${active ? "desactivada" : "activada"}`,
          ),
        onError: (error) => notify("error", getErrorMessage(error)),
      },
    );

  const closeDelete = () => {
    setDeleting(null);
    deleteVariant.reset();
  };

  return (
    <section className="mt-8 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Variantes</h2>
        <Button
          label="Agregar variante"
          disabled={editing !== null}
          onClick={() => setEditing("new")}
        />
      </div>
      {isOnlyVariant && (
        <p className="text-sm text-gray-600">
          Un producto necesita al menos una variante, por eso esta no se puede
          eliminar.
        </p>
      )}

      {editing === "new" && (
        <article className="rounded-2xl bg-white p-4 shadow-xl sm:p-8">
          <h3 className="mb-4 text-lg font-bold">Nueva variante</h3>
          <VariantForm product={product} onClose={() => setEditing(null)} />
        </article>
      )}

      {product.variants.map((variant) => (
        <article
          key={variant.id}
          className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-xl sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">{variant.name}</h3>
            <Badge
              label={variant.active ? "Activa" : "Inactiva"}
              tone={variant.active ? "green" : "gray"}
            />
          </div>
          {editing === variant.id ? (
            <VariantForm
              product={product}
              variant={variant}
              onClose={() => setEditing(null)}
            />
          ) : (
            <>
              <VariantSummary variant={variant} product={product} />
              <div className="flex flex-wrap gap-2">
                <Button
                  label="Editar"
                  size="sm"
                  disabled={editing !== null}
                  onClick={() => setEditing(variant.id)}
                />
                <Button
                  label={variant.active ? "Desactivar" : "Activar"}
                  variant="secondary"
                  size="sm"
                  disabled={updateVariant.isPending}
                  onClick={() => toggleActive(variant)}
                />
                <Button
                  label="Eliminar"
                  variant="danger"
                  size="sm"
                  disabled={isOnlyVariant}
                  onClick={() => setDeleting(variant)}
                />
              </div>
            </>
          )}
          <VariantImages variant={variant} />
        </article>
      ))}

      {deleting && (
        <ConfirmDialog
          title="Eliminar variante"
          confirmLabel="Eliminar"
          isPending={deleteVariant.isPending}
          error={deleteVariant.error}
          onClose={closeDelete}
          onConfirm={() =>
            deleteVariant.mutate(deleting.id, {
              onSuccess: () => {
                notify("success", `Variante "${deleting.name}" eliminada`);
                closeDelete();
              },
            })
          }
        >
          <p>
            Se borrará <strong>{deleting.name}</strong> con sus imágenes. No se
            puede deshacer.
          </p>
        </ConfirmDialog>
      )}
    </section>
  );
}

function VariantSummary({
  variant,
  product,
}: {
  variant: AdminVariant;
  product: AdminProduct;
}) {
  const mode = stockMode(product, variant.openPreorder);
  const isOnDemand =
    mode === "EXTRAS" &&
    product.preorderClosesAt !== null &&
    Date.parse(product.preorderClosesAt) > Date.now();
  const rows = [
    ["SKU", variant.sku],
    ["Precio", formatMoney(variant.priceCents)],
    [STOCK_LABELS[mode], variant.stock],
    ["Apartado", variant.reserved],
    ["Disponible", isOnDemand ? "Sin límite hasta el corte" : variant.available],
    ["Condición", CONDITION_LABELS[variant.condition]],
    ["Grado", variant.grade],
    ["Artista de portada", variant.coverArtist?.name],
    ["Notas", variant.conditionNotes],
  ].filter(([, value]) => value !== null && value !== undefined);

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-gray-600">{label}</dt>
          <dd className="break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
