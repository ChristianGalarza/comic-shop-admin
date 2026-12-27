"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useState } from "react";
import AuthGate from "@/components/auth/AuthGate";
import { NoticesProvider } from "@/components/ui/Notices";

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // La API corre en local: no depende de que el navegador tenga internet.
        networkMode: "always",
        // Repetir un 401, 403 o 404 daría el mismo resultado.
        retry: (failures, error) =>
          failures < 1 &&
          isAxiosError(error) &&
          (error.response?.status ?? 500) >= 500,
      },
      mutations: { networkMode: "always" },
    },
  });

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <NoticesProvider>
        <AuthGate>{children}</AuthGate>
      </NoticesProvider>
    </QueryClientProvider>
  );
}
