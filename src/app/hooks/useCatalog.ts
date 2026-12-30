import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback } from "react";
import { CatalogService } from "@/services/catalog/catalog.service";
import type { CatalogItem, CatalogQuery, ImportRun } from "@/types/Catalog";

const POLL_MS = 3000;

export const useCatalogItems = (query: CatalogQuery) =>
  useQuery({
    queryKey: ["catalog", "list", query],
    queryFn: () => CatalogService.getPage(query),
    placeholderData: keepPreviousData,
  });

export const useCatalogFilters = () =>
  useQuery({
    queryKey: ["catalog", "filters"],
    queryFn: CatalogService.getFilters,
  });

/** Importar también publica los números de las series que alguien sigue. */
export const useInvalidateCatalog = () => {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["catalog"] }),
        queryClient.invalidateQueries({ queryKey: ["products"] }),
      ]),
    [queryClient],
  );
};

export const usePublishItems = () =>
  useMutation({
    mutationFn: (items: CatalogItem[]) =>
      CatalogService.publish(items.map(({ id }) => id)),
    // También al fallar: pudo publicarse una parte.
    onSettled: useInvalidateCatalog(),
  });

export const useImports = () =>
  useQuery({
    queryKey: ["imports"],
    queryFn: CatalogService.getImports,
    refetchInterval: ({ state }) =>
      state.data?.some(({ status }) => status === "RUNNING") ? POLL_MS : false,
  });

export const useStartLunarImport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: CatalogService.startLunarImport,
    onSuccess: (run) =>
      queryClient.setQueryData<ImportRun[]>(["imports"], (runs = []) => [
        run,
        ...runs,
      ]),
    // También al fallar: un 409 significa que ya hay otra en curso.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["imports"] }),
  });
};
