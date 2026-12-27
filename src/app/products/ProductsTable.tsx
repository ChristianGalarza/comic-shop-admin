"use client";

import Link from "next/link";
import { useState } from "react";
import { useDeleteProduct, useUpdateProduct } from "@/app/hooks/useProducts";
import Badge from "@/components/ui/Badge";
import Button, { buttonClass } from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useNotify } from "@/components/ui/Notices";
import styles from "@/components/ui/table.module.scss";
import Thumbnail from "@/components/ui/Thumbnail";
import { isPreorder } from "@/lib/dates";
import { getErrorMessage } from "@/lib/errors";
import { PRODUCT_TYPE_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import type { AdminProduct, AdminVariant } from "@/types/Product";

const priceRange = (variants: AdminVariant[]) => {
  const prices = variants.map((variant) => variant.priceCents);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatMoney(min)
    : `${formatMoney(min)} – ${formatMoney(max)}`;
};

const HEADERS = [
  "Producto",
  "Tipo",
  "Editorial",
  "Variantes",
  "Precio",
  "Stock",
  "Apartado",
  "Estado",
  "Acciones",
];

export default function ProductsTable({
  products,
}: {
  products: AdminProduct[];
}) {
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);
  const notify = useNotify();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const toggleActive = ({ id, title, active }: AdminProduct) =>
    updateProduct.mutate(
      { id, body: { active: !active } },
      {
        onSuccess: () =>
          notify("success", `"${title}" ${active ? "desactivado" : "activado"}`),
        onError: (error) => notify("error", getErrorMessage(error)),
      },
    );

  const closeDelete = () => {
    setDeleting(null);
    deleteProduct.reset();
  };

  const confirmDelete = ({ id, title }: AdminProduct) =>
    deleteProduct.mutate(id, {
      onSuccess: () => {
        notify("success", `"${title}" eliminado`);
        closeDelete();
      },
    });

  return (
    <div className="overflow-x-auto rounded-lg shadow-md">
      <table className={`${styles.table} w-full`}>
        <thead className="bg-gray-800 text-sm uppercase text-white">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} className="px-3 py-3 text-left">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="transition hover:bg-gray-100">
              <td className="min-w-56 px-3 py-4">
                <div className="flex items-center gap-3">
                  <Thumbnail
                    url={
                      product.variants.find((v) => v.images.length > 0)
                        ?.images[0].url
                    }
                    alt=""
                  />
                  <div>
                    <Link
                      href={`/products/${product.id}`}
                      className="font-semibold hover:underline"
                    >
                      {product.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {isPreorder(product.releaseDate) && (
                        <Badge label="Preventa" tone="blue" />
                      )}
                      {product.featured && (
                        <Badge label="Destacado" tone="yellow" />
                      )}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-3 py-4">{PRODUCT_TYPE_LABELS[product.type]}</td>
              <td className="px-3 py-4">{product.publisher?.name ?? "—"}</td>
              <td className="px-3 py-4">{product.variants.length}</td>
              <td className="whitespace-nowrap px-3 py-4">
                {priceRange(product.variants)}
              </td>
              <td className="px-3 py-4">
                {product.variants.reduce((sum, v) => sum + v.stock, 0)}
              </td>
              <td className="px-3 py-4">
                {product.variants.reduce((sum, v) => sum + v.reserved, 0)}
              </td>
              <td className="px-3 py-4">
                <Badge
                  label={product.active ? "Activo" : "Inactivo"}
                  tone={product.active ? "green" : "gray"}
                />
              </td>
              <td className="px-3 py-4">
                <div className="flex gap-2">
                  <Link
                    href={`/products/${product.id}`}
                    className={buttonClass("primary", "sm")}
                  >
                    Editar
                  </Link>
                  <Button
                    label={product.active ? "Desactivar" : "Activar"}
                    variant="secondary"
                    size="sm"
                    disabled={updateProduct.isPending}
                    onClick={() => toggleActive(product)}
                  />
                  <Button
                    label="Eliminar"
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleting(product)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {deleting && (
        <ConfirmDialog
          title="Eliminar producto"
          confirmLabel="Eliminar"
          isPending={deleteProduct.isPending}
          error={deleteProduct.error}
          onConfirm={() => confirmDelete(deleting)}
          onClose={closeDelete}
        >
          <p>
            Se borrará <strong>{deleting.title}</strong> con todas sus variantes
            e imágenes. No se puede deshacer.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}
