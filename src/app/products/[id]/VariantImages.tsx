"use client";

import Image from "next/image";
import { useState } from "react";
import { useDeleteImage, useUploadImages } from "@/app/hooks/useProducts";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import ImageInput from "@/components/ui/ImageInput";
import { useNotify } from "@/components/ui/Notices";
import type { AdminVariant, VariantImage } from "@/types/Product";

export default function VariantImages({ variant }: { variant: AdminVariant }) {
  const [deleting, setDeleting] = useState<VariantImage | null>(null);
  const notify = useNotify();
  const uploadImages = useUploadImages();
  const deleteImage = useDeleteImage();

  const closeDelete = () => {
    setDeleting(null);
    deleteImage.reset();
  };

  return (
    <div className="flex flex-col gap-3">
      {variant.images.length > 0 && (
        <ul className="flex flex-wrap gap-4">
          {variant.images.map((image, index) => (
            <li key={image.path} className="flex flex-col items-center gap-2">
              <Image
                unoptimized
                src={image.url}
                alt={`${variant.name}, imagen ${index + 1}`}
                width={96}
                height={144}
                className="h-36 w-24 rounded object-cover"
              />
              <Button
                label="Eliminar"
                aria-label={`Eliminar imagen ${index + 1} de ${variant.name}`}
                variant="secondary"
                size="sm"
                onClick={() => setDeleting(image)}
              />
            </li>
          ))}
        </ul>
      )}
      <ImageInput
        id={`images-${variant.id}`}
        label={uploadImages.isPending ? "Subiendo imágenes..." : "Subir imágenes"}
        disabled={uploadImages.isPending}
        onSelect={(files) =>
          uploadImages.mutate(
            { variantId: variant.id, files },
            {
              onSuccess: () =>
                notify(
                  "success",
                  files.length === 1 ? "Imagen subida" : "Imágenes subidas",
                ),
            },
          )
        }
      />
      {uploadImages.isError && <ErrorMessage error={uploadImages.error} />}

      {deleting && (
        <ConfirmDialog
          title="Eliminar imagen"
          confirmLabel="Eliminar"
          isPending={deleteImage.isPending}
          error={deleteImage.error}
          onClose={closeDelete}
          onConfirm={() =>
            deleteImage.mutate(
              { variantId: variant.id, path: deleting.path },
              {
                onSuccess: () => {
                  notify("success", "Imagen eliminada");
                  closeDelete();
                },
              },
            )
          }
        >
          <p>La imagen dejará de verse en la tienda. No se puede deshacer.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
