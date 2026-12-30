import type {
  Address,
  CreateAddressBody,
  CreateCustomerBody,
  CustomerDetail,
  CustomerSummary,
  PayPullItemsBody,
  UpdateCustomerBody,
} from "@/types/Customer";
import type { HttpResponse, Page } from "@/types/HttpResponse";
import type {
  PullItem,
  PullItemBody,
  Subscription,
  SubscriptionBody,
} from "@/types/PullList";
import { comicsAPI } from "../API";

export const CustomerService = {
  getPage: async (q: string, page: number): Promise<Page<CustomerSummary>> => {
    const response = await comicsAPI.get<HttpResponse<Page<CustomerSummary>>>(
      "/admin/customers",
      { params: { q: q || undefined, page, pageSize: 24 } },
    );
    return response.data.data;
  },

  getById: async (id: string): Promise<CustomerDetail> => {
    const response = await comicsAPI.get<HttpResponse<CustomerDetail>>(
      `/admin/customers/${id}`,
    );
    return response.data.data;
  },

  create: async (body: CreateCustomerBody): Promise<CustomerDetail> => {
    const response = await comicsAPI.post<HttpResponse<CustomerDetail>>(
      "/admin/customers",
      body,
    );
    return response.data.data;
  },

  update: async (
    id: string,
    body: UpdateCustomerBody,
  ): Promise<CustomerDetail> => {
    const response = await comicsAPI.patch<HttpResponse<CustomerDetail>>(
      `/admin/customers/${id}`,
      body,
    );
    return response.data.data;
  },

  addAddress: async (id: string, body: CreateAddressBody): Promise<Address> => {
    const response = await comicsAPI.post<HttpResponse<Address>>(
      `/admin/customers/${id}/addresses`,
      body,
    );
    return response.data.data;
  },

  subscribe: async (
    id: string,
    body: SubscriptionBody,
  ): Promise<Subscription> => {
    const response = await comicsAPI.post<HttpResponse<Subscription>>(
      `/admin/customers/${id}/subscriptions`,
      body,
    );
    return response.data.data;
  },

  unsubscribe: async (id: string, subscriptionId: number): Promise<void> => {
    await comicsAPI.delete(
      `/admin/customers/${id}/subscriptions/${subscriptionId}`,
    );
  },

  updatePullItem: async (
    id: string,
    itemId: number,
    body: PullItemBody,
  ): Promise<PullItem> => {
    const response = await comicsAPI.patch<HttpResponse<PullItem>>(
      `/admin/customers/${id}/pull-items/${itemId}`,
      body,
    );
    return response.data.data;
  },

  payPullItems: async (
    id: string,
    body: PayPullItemsBody,
  ): Promise<{ orderId: number }> => {
    const response = await comicsAPI.post<HttpResponse<{ orderId: number }>>(
      `/admin/customers/${id}/pull-items/pay`,
      body,
    );
    return response.data.data;
  },

  link: async (id: string, accountId: string): Promise<CustomerDetail> => {
    const response = await comicsAPI.post<HttpResponse<CustomerDetail>>(
      `/admin/customers/${id}/link`,
      { accountId },
    );
    return response.data.data;
  },
};
