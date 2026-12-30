import type { Distributor } from "@/types/Catalog";
import type { HttpResponse } from "@/types/HttpResponse";
import type {
  ChangeCutoffBody,
  CreatePurchaseOrderBody,
  FocDetail,
  FocWeek,
  PurchaseOrderDetail,
  PurchaseOrderExport,
  PurchaseOrderSummary,
  ReceiveBody,
  ReceiveResult,
} from "@/types/Purchasing";
import { comicsAPI } from "../API";

export const PurchasingService = {
  getFocWeeks: async (): Promise<FocWeek[]> => {
    const response =
      await comicsAPI.get<HttpResponse<FocWeek[]>>("/admin/foc");
    return response.data.data;
  },

  getFoc: async (
    focDate: string,
    distributor: Distributor,
  ): Promise<FocDetail> => {
    const response = await comicsAPI.get<HttpResponse<FocDetail>>(
      `/admin/foc/${focDate}`,
      { params: { distributor } },
    );
    return response.data.data;
  },

  changeCutoff: async (
    focDate: string,
    body: ChangeCutoffBody,
  ): Promise<FocDetail> => {
    const response = await comicsAPI.put<HttpResponse<FocDetail>>(
      `/admin/foc/${focDate}/cutoff`,
      body,
    );
    return response.data.data;
  },

  getOrders: async (): Promise<PurchaseOrderSummary[]> => {
    const response = await comicsAPI.get<HttpResponse<PurchaseOrderSummary[]>>(
      "/admin/purchase-orders",
    );
    return response.data.data;
  },

  getOrder: async (id: number): Promise<PurchaseOrderDetail> => {
    const response = await comicsAPI.get<HttpResponse<PurchaseOrderDetail>>(
      `/admin/purchase-orders/${id}`,
    );
    return response.data.data;
  },

  createOrder: async (
    body: CreatePurchaseOrderBody,
  ): Promise<PurchaseOrderDetail> => {
    const response = await comicsAPI.post<HttpResponse<PurchaseOrderDetail>>(
      "/admin/purchase-orders",
      body,
    );
    return response.data.data;
  },

  exportOrder: async (id: number): Promise<PurchaseOrderExport> => {
    const response = await comicsAPI.get<HttpResponse<PurchaseOrderExport>>(
      `/admin/purchase-orders/${id}/export`,
    );
    return response.data.data;
  },

  receive: async (id: number, body: ReceiveBody): Promise<ReceiveResult> => {
    const response = await comicsAPI.post<HttpResponse<ReceiveResult>>(
      `/admin/purchase-orders/${id}/receive`,
      body,
    );
    return response.data.data;
  },
};
