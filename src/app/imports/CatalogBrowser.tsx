"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCatalogItems, usePublishItems } from "@/app/hooks/useCatalog";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Pagination from "@/components/ui/Pagination";
import type {
  CatalogItem,
  CatalogQuery,
  PublishResult,
} from "@/types/Catalog";
import CatalogFiltersForm from "./CatalogFiltersForm";
import CatalogTable from "./CatalogTable";
import { catalogUrl, readCatalogQuery } from "./catalogUrl";

const MAX_PUBLISH = 100;

export default function CatalogBrowser() {
  const router = useRouter();
  const query = readCatalogQuery(useSearchParams());
  const { data, error, isPending, isPlaceholderData, refetch } =
    useCatalogItems(query);
  const publishItems = usePublishItems();
  // Se conserva al cambiar de página o de filtro.
  const [selected, setSelected] = useState<ReadonlyMap<number, CatalogItem>>(
    new Map(),
  );

  const { page } = query;
  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  // Pasa al agregar todo lo de la última página con el filtro «Sin agregar».
  const isPastEnd = Boolean(data) && !isPlaceholderData && page > lastPage;
  const lastPageUrl = catalogUrl({ ...query, page: lastPage });
  const hasFilters = catalogUrl({ ...query, page: 1 }) !== "/imports";

  useEffect(() => {
    if (isPastEnd) router.replace(lastPageUrl);
  }, [isPastEnd, lastPageUrl, router]);

  const goTo = (changes: Partial<CatalogQuery>) =>
    router.push(catalogUrl({ ...query, page: 1, ...changes }));

  const select = (items: CatalogItem[], isSelected: boolean) =>
    setSelected((current) => {
      const next = new Map(current);
      for (const item of items) {
        if (isSelected) next.set(item.id, item);
        else next.delete(item.id);
      }
      return next;
    });

  const clearSelection = () => setSelected(new Map());

  const showBar =
    selected.size > 0 || publishItems.isError || publishItems.isSuccess;

  return (
    <section aria-label="Artículos del catálogo">
      <CatalogFiltersForm
        query={query}
        hasFilters={hasFilters}
        onChange={goTo}
      />

      {error && (
        <ErrorMessage
          title="No pudimos cargar el catálogo"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {data && data.total === 0 && (
        <p>
          {hasFilters
            ? "No hay artículos con estos filtros."
            : "El catálogo está vacío. Trae una semana de Lunar para empezar."}
        </p>
      )}
      {data && data.items.length > 0 && (
        <>
          <CatalogTable
            items={data.items}
            selected={selected}
            disabled={publishItems.isPending}
            onSelect={select}
          />
          <Pagination
            data={data}
            noun={["artículo", "artículos"]}
            onPage={(next) => goTo({ page: next })}
          />
        </>
      )}

      {showBar && (
        <div className="sticky bottom-0 z-10 mt-4 rounded-t-lg border border-gray-300 bg-white p-4 shadow-lg">
          {publishItems.isError && (
            <ErrorMessage
              title="No se agregaron los artículos"
              error={publishItems.error}
            />
          )}
          {publishItems.isSuccess && (
            <PublishSummary
              result={publishItems.data}
              items={publishItems.variables}
              onClose={publishItems.reset}
            />
          )}
          {selected.size > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <p role="status" className="font-medium">
                {selected.size}{" "}
                {selected.size === 1 ? "seleccionado" : "seleccionados"}
              </p>
              <Button
                label={
                  publishItems.isPending ? "Agregando..." : "Agregar a la tienda"
                }
                disabled={
                  publishItems.isPending || selected.size > MAX_PUBLISH
                }
                onClick={() =>
                  publishItems.mutate([...selected.values()], {
                    onSuccess: clearSelection,
                  })
                }
              />
              <Button
                label="Quitar selección"
                variant="secondary"
                disabled={publishItems.isPending}
                onClick={clearSelection}
              />
              {selected.size > MAX_PUBLISH && (
                <p role="alert" className="text-sm text-red-600">
                  Puedes agregar máximo {MAX_PUBLISH} a la vez.
                </p>
              )}
              {publishItems.isPending && (
                <p className="text-sm text-gray-600">
                  Puede tardar varios segundos.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

interface PublishSummaryProps {
  result: PublishResult;
  /** Lo que se envió, para nombrar los omitidos. */
  items: CatalogItem[];
  onClose: () => void;
}

function PublishSummary({
  result: { published, skipped },
  items,
  onClose,
}: PublishSummaryProps) {
  const titles = new Map(items.map(({ id, title }) => [id, title]));

  return (
    <div className="mb-2 flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <p role="status" className="font-semibold">
          {published === 1
            ? "Se agregó 1 artículo a la tienda."
            : `Se agregaron ${published} artículos a la tienda.`}
          {skipped.length > 0 && ` Omitidos: ${skipped.length}.`}
        </p>
        {published > 0 && (
          <p>
            Tus clientes ya pueden reservarlos.{" "}
            <Link
              href="/?stage=TO_ORDER"
              className="text-blue-700 underline"
            >
              Ver pendientes de pedir
            </Link>
          </p>
        )}
        {skipped.length > 0 && (
          <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5 text-sm">
            {skipped.map(({ id, reason }) => (
              <li key={id}>
                {titles.get(id) ?? `Artículo ${id}`}: {reason}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button
        label="Cerrar"
        aria-label="Cerrar resumen"
        variant="secondary"
        size="sm"
        onClick={onClose}
      />
    </div>
  );
}
