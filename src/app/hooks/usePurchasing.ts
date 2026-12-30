import { useMutation, useQuery } from "@tanstack/react-query";
import { PurchasingService } from "@/services/purchasing/purchasing.service";
import type { Distributor } from "@/types/Catalog";
import type { ChangeCutoffBody, ReceiveBody } from "@/types/Purchasing";
import { useInvalidateOperations } from "./useInvalidateOperations";

export const useFocWeeks = () =>
  useQuery({ queryKey: ["foc", "list"], queryFn: PurchasingService.getFocWeeks });

export const useFoc = (focDate: string, distributor: Distributor) =>
  useQuery({
    queryKey: ["foc", "detail", focDate, distributor],
    queryFn: () => PurchasingService.getFoc(focDate, distributor),
  });

/** Al ampliar la fecha, los clientes pueden recibir números nuevos en su pull list. */
export const useChangeCutoff = (focDate: string) =>
  useMutation({
    mutationFn: (body: ChangeCutoffBody) =>
      PurchasingService.changeCutoff(focDate, body),
    onSettled: useInvalidateOperations(),
  });

export const usePurchaseOrders = () =>
  useQuery({
    queryKey: ["purchases", "list"],
    queryFn: PurchasingService.getOrders,
  });

export const usePurchaseOrder = (id: number) =>
  useQuery({
    queryKey: ["purchases", "detail", id],
    queryFn: () => PurchasingService.getOrder(id),
  });

export const useCreatePurchaseOrder = () =>
  useMutation({
    mutationFn: PurchasingService.createOrder,
    onSettled: useInvalidateOperations(),
  });

/** Es una mutación porque se pide al pulsar el botón y no conviene guardarla. */
export const useExportPurchaseOrder = (id: number) =>
  useMutation({ mutationFn: () => PurchasingService.exportOrder(id) });

export const useReceivePurchaseOrder = (id: number) =>
  useMutation({
    mutationFn: (body: ReceiveBody) => PurchasingService.receive(id, body),
    onSettled: useInvalidateOperations(),
  });
