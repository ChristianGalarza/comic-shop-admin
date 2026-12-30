import type {
  CreateDeliveryBody,
  Delivery,
  PendingDelivery,
  UpdateDeliveryBody,
} from "@/types/Delivery";
import type { HttpResponse, Page } from "@/types/HttpResponse";
import { comicsAPI } from "../API";

export const DeliveryService = {
  getPending: async (): Promise<PendingDelivery[]> => {
    const response = await comicsAPI.get<HttpResponse<PendingDelivery[]>>(
      "/admin/deliveries/pending",
    );
    return response.data.data;
  },

  getPage: async (page: number): Promise<Page<Delivery>> => {
    const response = await comicsAPI.get<HttpResponse<Page<Delivery>>>(
      "/admin/deliveries",
      { params: { page, pageSize: 24 } },
    );
    return response.data.data;
  },

  create: async (body: CreateDeliveryBody): Promise<Delivery> => {
    const response = await comicsAPI.post<HttpResponse<Delivery>>(
      "/admin/deliveries",
      body,
    );
    return response.data.data;
  },

  update: async (id: number, body: UpdateDeliveryBody): Promise<Delivery> => {
    const response = await comicsAPI.patch<HttpResponse<Delivery>>(
      `/admin/deliveries/${id}`,
      body,
    );
    return response.data.data;
  },
};
