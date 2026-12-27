import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { OrderService } from "@/services/orders/order.service";
import type { OrderStatus } from "@/types/Order";

export const useOrders = (status: OrderStatus | null) =>
  useQuery({
    queryKey: ["orders", "list", status],
    queryFn: () => OrderService.getAll(status),
  });

export const useOrder = (id: number) =>
  useQuery({
    queryKey: ["orders", "detail", id],
    queryFn: () => OrderService.getById(id),
  });

/** Un 409 significa que el pedido cambió de estado: se refresca también al fallar. */
const useInvalidateOrders = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["orders"] }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
    ]);
};

export const useUpdateOrderStatus = (id: number) =>
  useMutation({
    mutationFn: (status: "SHIPPED" | "DELIVERED") =>
      OrderService.updateStatus(id, status),
    onSettled: useInvalidateOrders(),
  });

export const useCancelOrder = (id: number) =>
  useMutation({
    mutationFn: (reason: string) => OrderService.cancel(id, reason),
    onSettled: useInvalidateOrders(),
  });

export const useMarkRefundDone = (id: number) =>
  useMutation({
    mutationFn: () => OrderService.markRefundDone(id),
    onSettled: useInvalidateOrders(),
  });
