import { useQueryClient } from "@tanstack/react-query";

const KEYS = [
  "products",
  "orders",
  "customers",
  "foc",
  "purchases",
  "deliveries",
];

/**
 * Un pago, un pedido a la distribuidora o una entrega se ven en todas estas pantallas.
 * Un 409 significa que algo cambió: se usa en `onSettled` para refrescar también al fallar.
 */
export const useInvalidateOperations = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
    );
};
