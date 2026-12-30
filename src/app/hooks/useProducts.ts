import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getErrorMessage } from "@/lib/errors";
import { ProductService } from "@/services/products/product.service";
import type {
  CreateVariantBody,
  ProductBody,
  ProductStage,
  VariantBody,
} from "@/types/Product";

export const useProducts = (stage: ProductStage, q: string, page: number) =>
  useQuery({
    queryKey: ["products", "list", stage, { q, page }],
    queryFn: () => ProductService.getPage(stage, q, page),
    // Al cambiar de etapa cambian las columnas: no se muestra lo de la anterior.
    placeholderData: (previous, query) =>
      query?.queryKey[2] === stage ? previous : undefined,
  });

export const useStageCounts = (q: string) =>
  useQuery({
    queryKey: ["products", "stages", { q }],
    queryFn: () => ProductService.countStages(q),
    placeholderData: keepPreviousData,
  });

export const useProduct = (id: number) =>
  useQuery({
    queryKey: ["products", "detail", id],
    queryFn: () => ProductService.getById(id),
  });

const useInvalidateProducts = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["products"] });
};

export const useCreateProduct = () =>
  useMutation({
    mutationFn: ProductService.create,
    onSuccess: useInvalidateProducts(),
  });

export const useUpdateProduct = () =>
  useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<ProductBody> }) =>
      ProductService.update(id, body),
    onSuccess: useInvalidateProducts(),
  });

export const useDeleteProduct = () =>
  useMutation({
    mutationFn: ProductService.remove,
    onSuccess: useInvalidateProducts(),
  });

export const useCreateVariant = (productId: number) =>
  useMutation({
    mutationFn: (body: CreateVariantBody) =>
      ProductService.createVariant(productId, body),
    onSuccess: useInvalidateProducts(),
  });

export const useUpdateVariant = () =>
  useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<VariantBody> }) =>
      ProductService.updateVariant(id, body),
    onSuccess: useInvalidateProducts(),
  });

export const useDeleteVariant = () =>
  useMutation({
    mutationFn: ProductService.removeVariant,
    onSuccess: useInvalidateProducts(),
  });

export const useUploadImages = () =>
  useMutation({
    mutationFn: async ({
      variantId,
      files,
    }: {
      variantId: number;
      files: File[];
    }) => {
      for (const [index, file] of files.entries()) {
        try {
          await ProductService.uploadImage(variantId, file);
        } catch (error) {
          throw new Error(
            `Se subieron ${index} de ${files.length} imágenes. Falló "${file.name}": ${getErrorMessage(error)}`,
          );
        }
      }
    },
    // También al fallar: las imágenes anteriores a la que falló ya se guardaron.
    onSettled: useInvalidateProducts(),
  });

export const useDeleteImage = () =>
  useMutation({
    mutationFn: ({ variantId, path }: { variantId: number; path: string }) =>
      ProductService.removeImage(variantId, path),
    onSuccess: useInvalidateProducts(),
  });
