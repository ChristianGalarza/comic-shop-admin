import type { HttpResponse, Page } from "@/types/HttpResponse";
import type {
  AdminProduct,
  CreateProductBody,
  CreateVariantBody,
  ListedProduct,
  ProductBody,
  ProductStage,
  VariantBody,
} from "@/types/Product";
import { comicsAPI } from "../API";

export const ProductService = {
  getPage: async (
    stage: ProductStage,
    q: string,
    page: number,
  ): Promise<Page<ListedProduct>> => {
    const response = await comicsAPI.get<HttpResponse<Page<ListedProduct>>>(
      "/admin/products",
      { params: { stage, q: q || undefined, page, pageSize: 24 } },
    );
    return response.data.data;
  },

  countStages: async (q: string): Promise<Record<ProductStage, number>> => {
    const response = await comicsAPI.get<
      HttpResponse<Record<ProductStage, number>>
    >("/admin/products/stages", { params: { q: q || undefined } });
    return response.data.data;
  },

  getById: async (id: number): Promise<AdminProduct> => {
    const response = await comicsAPI.get<HttpResponse<AdminProduct>>(
      `/admin/products/${id}`,
    );
    return response.data.data;
  },

  create: async (body: CreateProductBody): Promise<AdminProduct> => {
    const response = await comicsAPI.post<HttpResponse<AdminProduct>>(
      "/admin/products",
      body,
    );
    return response.data.data;
  },

  update: async (
    id: number,
    body: Partial<ProductBody>,
  ): Promise<AdminProduct> => {
    const response = await comicsAPI.patch<HttpResponse<AdminProduct>>(
      `/admin/products/${id}`,
      body,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<void> => {
    await comicsAPI.delete(`/admin/products/${id}`);
  },

  createVariant: async (
    productId: number,
    body: CreateVariantBody,
  ): Promise<void> => {
    await comicsAPI.post(`/admin/products/${productId}/variants`, body);
  },

  updateVariant: async (
    id: number,
    body: Partial<VariantBody>,
  ): Promise<void> => {
    await comicsAPI.patch(`/admin/variants/${id}`, body);
  },

  removeVariant: async (id: number): Promise<void> => {
    await comicsAPI.delete(`/admin/variants/${id}`);
  },

  uploadImage: async (variantId: number, file: File): Promise<void> => {
    const formData = new FormData();
    formData.append("image", file);
    await comicsAPI.post(`/admin/variants/${variantId}/images`, formData);
  },

  removeImage: async (variantId: number, path: string): Promise<void> => {
    await comicsAPI.delete(`/admin/variants/${variantId}/images`, {
      data: { path },
    });
  },
};
