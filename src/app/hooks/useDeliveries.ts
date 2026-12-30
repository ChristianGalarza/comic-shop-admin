import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { DeliveryService } from "@/services/deliveries/delivery.service";
import type { UpdateDeliveryBody } from "@/types/Delivery";
import { useInvalidateOperations } from "./useInvalidateOperations";

export const usePendingDeliveries = () =>
  useQuery({
    queryKey: ["deliveries", "pending"],
    queryFn: DeliveryService.getPending,
  });

export const useDeliveries = (page: number) =>
  useQuery({
    queryKey: ["deliveries", "list", page],
    queryFn: () => DeliveryService.getPage(page),
    placeholderData: keepPreviousData,
  });

export const useCreateDelivery = () =>
  useMutation({
    mutationFn: DeliveryService.create,
    onSettled: useInvalidateOperations(),
  });

export const useUpdateDelivery = () =>
  useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateDeliveryBody }) =>
      DeliveryService.update(id, body),
    onSettled: useInvalidateOperations(),
  });
