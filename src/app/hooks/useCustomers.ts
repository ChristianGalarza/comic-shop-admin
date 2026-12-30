import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CustomerService } from "@/services/customers/customer.service";
import type {
  CreateAddressBody,
  PayPullItemsBody,
  UpdateCustomerBody,
} from "@/types/Customer";
import type { PullItemBody, SubscriptionBody } from "@/types/PullList";
import { useInvalidateOperations } from "./useInvalidateOperations";

export const useCustomers = (q: string, page: number, enabled = true) =>
  useQuery({
    queryKey: ["customers", "list", { q, page }],
    queryFn: () => CustomerService.getPage(q, page),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useCustomer = (id: string) =>
  useQuery({
    queryKey: ["customers", "detail", id],
    queryFn: () => CustomerService.getById(id),
  });

export const useCreateCustomer = () =>
  useMutation({
    mutationFn: CustomerService.create,
    onSettled: useInvalidateOperations(),
  });

export const useUpdateCustomer = (id: string) =>
  useMutation({
    mutationFn: (body: UpdateCustomerBody) => CustomerService.update(id, body),
    onSettled: useInvalidateOperations(),
  });

export const useAddAddress = (id: string) =>
  useMutation({
    mutationFn: (body: CreateAddressBody) =>
      CustomerService.addAddress(id, body),
    onSettled: useInvalidateOperations(),
  });

export const useSubscribe = (id: string) =>
  useMutation({
    mutationFn: (body: SubscriptionBody) => CustomerService.subscribe(id, body),
    onSettled: useInvalidateOperations(),
  });

export const useUnsubscribe = (id: string) =>
  useMutation({
    mutationFn: (subscriptionId: number) =>
      CustomerService.unsubscribe(id, subscriptionId),
    onSettled: useInvalidateOperations(),
  });

export const useUpdatePullItem = (id: string) =>
  useMutation({
    mutationFn: ({ itemId, body }: { itemId: number; body: PullItemBody }) =>
      CustomerService.updatePullItem(id, itemId, body),
    onSettled: useInvalidateOperations(),
  });

export const usePayPullItems = (id: string) =>
  useMutation({
    mutationFn: (body: PayPullItemsBody) =>
      CustomerService.payPullItems(id, body),
    onSettled: useInvalidateOperations(),
  });

export const useLinkCustomer = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: string) => CustomerService.link(id, accountId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        // Todo menos el cliente vinculado: ya no existe y su ficha sigue abierta.
        predicate: ({ queryKey }) =>
          !(queryKey[0] === "customers" && queryKey[2] === id),
      }),
  });
};
