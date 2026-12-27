import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PublisherService } from "@/services/publishers/publishers.service";
import type { PublisherFormData } from "@/types/zod/PublisherFormData";

export const usePublishers = () =>
  useQuery({ queryKey: ["publishers"], queryFn: PublisherService.getAll });

/** Los productos muestran el nombre de su editorial, así que también se refrescan. */
const useInvalidatePublishers = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["publishers"] }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
    ]);
};

export const useSavePublisher = () =>
  useMutation({
    mutationFn: ({ id, body }: { id?: number; body: PublisherFormData }) =>
      id === undefined
        ? PublisherService.create(body)
        : PublisherService.update(id, body),
    onSuccess: useInvalidatePublishers(),
  });

export const useDeletePublisher = () =>
  useMutation({
    mutationFn: PublisherService.remove,
    onSuccess: useInvalidatePublishers(),
  });
