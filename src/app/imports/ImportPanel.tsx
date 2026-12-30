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
import {
  addDays,
  formatDateTime,
  formatShortDay,
  mondaysBetween,
  nextMonday,
  storeToday,
} from "@/lib/dates";
import type { ImportRun } from "@/types/Catalog";

const MAX_CLOSINGS = 13;
const DEFAULT_CLOSINGS = 4;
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

const listFormatter = new Intl.ListFormat("es-MX", { type: "conjunction" });

/** Lunar tarda de 15 a 100 segundos por cierre. */
const duration = (closings: number) =>
  closings === 1
    ? "de 15 a 100 segundos"
    : `de ${Math.max(1, Math.round((closings * 15) / 60))} a ${Math.ceil((closings * 100) / 60)} minutos`;

const rangeError = (from: string, to: string, closings: number) => {
  if (!from || !to) return "Elige las dos fechas.";
  if (to < from) return "La fecha final no puede ser anterior a la inicial.";
  if (closings === 0) {
    return "Ese rango no incluye ningún lunes, el día en que cierra Lunar.";
  }
  return closings > MAX_CLOSINGS
    ? `El rango tiene ${closings} cierres y el máximo es ${MAX_CLOSINGS}. Acórtalo.`
    : undefined;
};

export default function ImportPanel() {
  const [from, setFrom] = useState(() => nextMonday(storeToday()));
  const [to, setTo] = useState(() => addDays(from, (DEFAULT_CLOSINGS - 1) * 7));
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
    if (!invalid) startImport.mutate({ from, to });
  };

  const closings = mondaysBetween(from, to);
  const invalid = rangeError(from, to, closings.length);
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
          className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"
        >
          <Field id="from" label="FOC desde">
            <input
              id="from"
              type="date"
              required
              value={from}
              onChange={({ target }) => setFrom(target.value)}
              aria-describedby="range-status"
              className={inputClass}
            />
          </Field>
          <Field id="to" label="FOC hasta">
            <input
              id="to"
              type="date"
              required
              min={from}
              value={to}
              onChange={({ target }) => setTo(target.value)}
              aria-describedby="range-status"
              className={inputClass}
            />
          </Field>
          <Button
            type="submit"
            label={isBusy ? "Importando..." : "Traer de Lunar"}
            disabled={isBusy || invalid !== undefined}
          />
        </fieldset>
      </form>
      <p
        id="range-status"
        role="status"
        className={`mt-3 text-sm ${invalid ? "text-red-600" : ""}`}
      >
        {invalid ?? (
          <>
            <strong>
              {closings.length === 1
                ? "1 cierre"
                : `${closings.length} cierres`}
            </strong>
            : {listFormatter.format(closings.map(formatShortDay))}. Tarda{" "}
            {duration(closings.length)}; mientras tanto puedes seguir usando el
            panel.
          </>
        )}
      </p>
      <p className="mt-1 max-w-prose text-sm text-gray-600">
        El FOC es el último día en que Lunar recibe pedidos. Un cómic sale unas
        tres semanas después: para los de febrero, trae los FOC de enero.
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
