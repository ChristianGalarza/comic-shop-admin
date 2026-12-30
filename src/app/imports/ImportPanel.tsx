"use client";

import { useEffect, useRef, useState } from "react";
import {
  useImports,
  useInvalidateCatalog,
  useStartLunarImport,
} from "@/app/hooks/useCatalog";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import { addWeeks, formatDateTime, formatDay, upcomingMondays } from "@/lib/dates";
import type { ImportRun } from "@/types/Catalog";

const MONDAYS = 16;
const MAX_WEEKS = 13;
const HISTORY_LENGTH = 5;

const STATUS: Record<ImportRun["status"], { label: string; tone: BadgeTone }> =
  {
    RUNNING: { label: "En curso", tone: "blue" },
    DONE: { label: "Lista", tone: "green" },
    FAILED: { label: "Falló", tone: "red" },
  };

const counts = (run: ImportRun) =>
  [
    `${run.total} leídos`,
    `${run.created} nuevos`,
    `${run.updated} actualizados`,
    `${run.skipped} omitidos`,
    `${run.published} publicados por suscripciones`,
  ].join(" · ");

export default function ImportPanel() {
  const [mondays] = useState(() => upcomingMondays(MONDAYS));
  const [from, setFrom] = useState(mondays[0]);
  const [weeks, setWeeks] = useState(1);
  const notify = useNotify();
  const invalidateCatalog = useInvalidateCatalog();
  const imports = useImports();
  const startImport = useStartLunarImport();

  const runs = imports.data;
  const running = runs?.find(({ status }) => status === "RUNNING");
  const history = runs
    ?.filter(({ status }) => status !== "RUNNING")
    .slice(0, HISTORY_LENGTH);
  const runningId = running?.id;
  const watchedId = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (runningId !== undefined) {
      watchedId.current = runningId;
      return;
    }
    const finished = runs?.find(({ id }) => id === watchedId.current);
    if (!finished) return;
    watchedId.current = undefined;
    invalidateCatalog();
    if (finished.status === "FAILED") {
      notify("error", `La importación falló. ${finished.error ?? ""}`.trim());
    } else {
      notify("success", `Importación lista: ${counts(finished)}`);
    }
  }, [runningId, runs, invalidateCatalog, notify]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    startImport.mutate({ from, weeks });
  };

  const isBusy = startImport.isPending || running !== undefined;

  return (
    <section
      aria-labelledby="import-title"
      className="mb-8 rounded-2xl bg-white p-4 shadow-xl sm:p-6"
    >
      <h2 id="import-title" className="mb-4 text-lg font-bold">
        Traer de Lunar
      </h2>
      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={isBusy}
          className="grid items-end gap-4 sm:grid-cols-[1fr_10rem_auto]"
        >
          <Field id="from" label="Primer FOC (lunes)">
            <select
              id="from"
              value={from}
              onChange={({ target }) => setFrom(target.value)}
              className={inputClass}
            >
              {mondays.map((monday) => (
                <option key={monday} value={monday}>
                  {formatDay(monday)}
                </option>
              ))}
            </select>
          </Field>
          <Field id="weeks" label="Semanas">
            <select
              id="weeks"
              value={weeks}
              onChange={({ target }) => setWeeks(Number(target.value))}
              className={inputClass}
            >
              {Array.from({ length: MAX_WEEKS }, (_, index) => (
                <option key={index} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
          </Field>
          <Button
            type="submit"
            label={isBusy ? "Importando..." : "Traer de Lunar"}
            disabled={isBusy}
          />
        </fieldset>
      </form>
      <p className="mt-2 text-sm text-gray-600">
        {weeks > 1 &&
          `Trae los cierres del ${formatDay(from)} al ${formatDay(addWeeks(from, weeks - 1))}. `}
        Tarda de 15 a 100 segundos por semana; mientras tanto puedes seguir
        usando el panel.
      </p>

      {startImport.isError && (
        <ErrorMessage
          title="No se inició la importación"
          error={startImport.error}
        />
      )}
      {imports.error && (
        <ErrorMessage
          title="No pudimos cargar las importaciones"
          error={imports.error}
          onRetry={imports.refetch}
        />
      )}
      {running && (
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <p role="status" className="font-semibold">
            Importando: {running.label}
          </p>
          <p className="text-sm">{counts(running)}</p>
        </div>
      )}

      <details className="mt-4">
        <summary className="cursor-pointer font-medium">
          Importaciones recientes
        </summary>
        {imports.isPending && <p className="mt-2">Cargando...</p>}
        {history?.length === 0 && (
          <p className="mt-2">Aún no hay importaciones terminadas.</p>
        )}
        {history && history.length > 0 && (
          <ul className="mt-2 divide-y divide-gray-200">
            {history.map((run) => (
              <li key={run.id} className="py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{run.label}</span>
                  <Badge {...STATUS[run.status]} />
                  <span className="text-sm text-gray-600">
                    {formatDateTime(run.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{counts(run)}</p>
                {run.error && (
                  <p className="break-words text-sm text-red-700">
                    {run.error}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </details>
    </section>
  );
}
