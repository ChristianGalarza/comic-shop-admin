import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SettingsService } from "@/services/settings/settings.service";

export const useSettings = () =>
  useQuery({ queryKey: ["settings"], queryFn: SettingsService.get });

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: SettingsService.update,
    // Mueve fechas límite, precios sugeridos y descuentos en casi todas las pantallas.
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
