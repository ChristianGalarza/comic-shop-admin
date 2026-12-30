"use client";

import Link from "next/link";
import { useCatalogFilters } from "@/app/hooks/useCatalog";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { formatDay } from "@/lib/dates";
import { CATALOG_KIND_LABELS } from "@/lib/labels";
import type { CatalogKind, CatalogQuery } from "@/types/Catalog";

interface CatalogFiltersFormProps {
  query: CatalogQuery;
  hasFilters: boolean;
  onChange: (changes: Partial<CatalogQuery>) => void;
}

/** El valor de la URL aparece aunque las opciones no hayan cargado o ya no lo incluyan. */
const withCurrent = (options: string[] = [], current: string | null) =>
  current === null || options.includes(current)
    ? options
    : [current, ...options];

export default function CatalogFiltersForm({
  query,
  hasFilters,
  onChange,
}: CatalogFiltersFormProps) {
  const filters = useCatalogFilters();

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    onChange({ q: String(value).trim() });
  };

  return (
    <>
      <form
        role="search"
        onSubmit={handleSearch}
        className="mb-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-4">
          <div className="w-full max-w-md">
            <Field id="q" label="Buscar">
              <input
                key={query.q}
                id="q"
                name="q"
                type="search"
                defaultValue={query.q}
                placeholder="Buscar en el catálogo..."
                className={inputClass}
              />
            </Field>
          </div>
          <Button type="submit" label="Buscar" variant="secondary" />
        </div>
        <Field id="focDate" label="FOC">
          <select
            id="focDate"
            value={query.focDate ?? ""}
            onChange={({ target }) =>
              onChange({ focDate: target.value || null })
            }
            className={inputClass}
          >
            <option value="">Todas las fechas</option>
            {withCurrent(filters.data?.focDates, query.focDate).map((date) => (
              <option key={date} value={date}>
                {formatDay(date)}
              </option>
            ))}
          </select>
        </Field>
        <Field id="publisher" label="Editorial">
          <select
            id="publisher"
            value={query.publisher ?? ""}
            onChange={({ target }) =>
              onChange({ publisher: target.value || null })
            }
            className={inputClass}
          >
            <option value="">Todas</option>
            {withCurrent(filters.data?.publishers, query.publisher).map(
              (publisher) => (
                <option key={publisher} value={publisher}>
                  {publisher}
                </option>
              ),
            )}
          </select>
        </Field>
        <Field id="kind" label="Tipo">
          <select
            id="kind"
            value={query.kind ?? ""}
            onChange={({ target }) =>
              onChange({ kind: (target.value as CatalogKind) || null })
            }
            className={inputClass}
          >
            <option value="">Todos</option>
            {Object.entries(CATALOG_KIND_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="published" label="En la tienda">
          <select
            id="published"
            value={query.published === null ? "" : String(query.published)}
            onChange={({ target }) =>
              onChange({
                published: target.value ? target.value === "true" : null,
              })
            }
            className={inputClass}
          >
            <option value="">Todos</option>
            <option value="false">Sin agregar</option>
            <option value="true">Ya agregados</option>
          </select>
        </Field>
        {hasFilters && (
          <Link
            href="/imports"
            className="justify-self-start text-blue-700 underline"
          >
            Quitar filtros
          </Link>
        )}
      </form>
      {filters.error && (
        <ErrorMessage
          title="No pudimos cargar las fechas y editoriales"
          error={filters.error}
          onRetry={filters.refetch}
        />
      )}
    </>
  );
}
