import type { HttpResponse } from "@/types/HttpResponse";
import type { Publisher } from "@/types/Publisher";
import type { PublisherFormData } from "@/types/zod/PublisherFormData";
import { comicsAPI } from "../API";

export const PublisherService = {
  getAll: async (): Promise<Publisher[]> => {
    const response =
      await comicsAPI.get<HttpResponse<Publisher[]>>("/publishers");
    return response.data.data;
  },

  create: async (body: PublisherFormData): Promise<void> => {
    await comicsAPI.post("/admin/publishers", body);
  },

  update: async (id: number, body: PublisherFormData): Promise<void> => {
    await comicsAPI.patch(`/admin/publishers/${id}`, body);
  },

  remove: async (id: number): Promise<void> => {
    await comicsAPI.delete(`/admin/publishers/${id}`);
  },
};
