"use client";

import { useSettings } from "@/app/hooks/useSettings";
import ErrorMessage from "@/components/ui/ErrorMessage";
import SettingsForm from "./SettingsForm";

export default function SettingsPage() {
  const { data: settings, error, isPending, refetch } = useSettings();

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Ajustes</h1>
      {error && (
        <ErrorMessage
          title="No pudimos cargar los ajustes"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {settings && <SettingsForm settings={settings} />}
    </main>
  );
}
