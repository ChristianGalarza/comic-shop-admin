import type {
  CatalogFilters,
  CatalogItem,
  CatalogQuery,
  ImportRun,
  LunarImportBody,
  PublishResult,
} from "@/types/Catalog";
import type { HttpResponse, Page } from "@/types/HttpResponse";
import { comicsAPI } from "../API";

const PAGE_SIZE = 50;

export const CatalogService = {
  getPage: async (query: CatalogQuery): Promise<Page<CatalogItem>> => {
    const response = await comicsAPI.get<HttpResponse<Page<CatalogItem>>>(
      "/admin/catalog-items",
      {
        // Axios omite los `null` de la URL.
        params: { ...query, q: query.q || null, pageSize: PAGE_SIZE },
      },
    );
    return response.data.data;
  },

  getFilters: async (): Promise<CatalogFilters> => {
    const response = await comicsAPI.get<HttpResponse<CatalogFilters>>(
      "/admin/catalog-items/filters",
    );
    return response.data.data;
  },

  publish: async (itemIds: number[]): Promise<PublishResult> => {
    const response = await comicsAPI.post<HttpResponse<PublishResult>>(
      "/admin/catalog-items/publish",
      { itemIds },
    );
    return response.data.data;
  },

  getImports: async (): Promise<ImportRun[]> => {
    const response =
      await comicsAPI.get<HttpResponse<ImportRun[]>>("/admin/imports");
    return response.data.data;
  },

  startLunarImport: async (body: LunarImportBody): Promise<ImportRun> => {
    const response = await comicsAPI.post<HttpResponse<ImportRun>>(
      "/admin/imports/lunar",
      body,
    );
    return response.data.data;
  },
};
