import type { HttpResponse } from "@/types/HttpResponse";
import type { AdminOrder, OrderStatus } from "@/types/Order";
import { comicsAPI } from "../API";

export const OrderService = {
  getAll: async (status: OrderStatus | null): Promise<AdminOrder[]> => {
    const response = await comicsAPI.get<HttpResponse<AdminOrder[]>>(
      "/admin/orders",
      { params: { status: status ?? undefined } },
    );
    return response.data.data;
  },

  getById: async (id: number): Promise<AdminOrder> => {
    const response = await comicsAPI.get<HttpResponse<AdminOrder>>(
      `/admin/orders/${id}`,
    );
    return response.data.data;
  },

  updateStatus: async (
    id: number,
    status: "SHIPPED" | "DELIVERED",
  ): Promise<void> => {
    await comicsAPI.patch(`/admin/orders/${id}/status`, { status });
  },

  cancel: async (id: number, reason: string): Promise<void> => {
    await comicsAPI.post(`/admin/orders/${id}/cancel`, { reason });
  },

  markRefundDone: async (id: number): Promise<void> => {
    await comicsAPI.post(`/admin/orders/${id}/refund-done`);
  },
};
