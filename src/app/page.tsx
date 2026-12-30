"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import Button, { buttonClass } from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { inputClass } from "@/components/ui/Field";
import Pagination from "@/components/ui/Pagination";
import Tabs from "@/components/ui/Tabs";
import type { ProductStage } from "@/types/Product";
import { useProducts, useStageCounts } from "./hooks/useProducts";
import ClosingGroups from "./products/ClosingGroups";
import ProductsTable from "./products/ProductsTable";

const STAGES: {
  stage: ProductStage;
  label: string;
  hint: string;
  empty: string;
}[] = [
  {
    stage: "IN_STORE",
    label: "En existencia",
    hint: "Lo que ya llegó a la tienda y lo que creaste a mano.",
    empty: "Aún no hay productos en existencia.",
  },
  {
    stage: "TO_ORDER",
    label: "Pendientes de pedir",
    hint: "Los elegiste del catálogo y tus clientes ya pueden reservarlos. Falta pedirlos a la distribuidora antes de su FOC.",
    empty:
      "No falta pedir nada. Agrega cómics desde «Importar catálogo» para que aparezcan aquí.",
  },
  {
    stage: "ORDERED",
    label: "Pedidos, por llegar",
    hint: "Ya los pediste. Cuando lleguen, regístralos para pasarlos a existencia.",
    empty: "No hay pedidos por llegar.",
  },
  {
    stage: "MISSED",
    label: "No se pidieron",
    hint: "Su FOC pasó sin que nadie los pagara ni los pidieras. Desactívalos o elimínalos para que no sigan en la tienda.",
    empty: "No hay cómics que se quedaran sin pedir.",
  },
];

const listUrl = (stage: ProductStage, q: string, page: number) => {
  const params = new URLSearchParams();
  if (stage !== "IN_STORE") params.set("stage", stage);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/?${query}` : "/";
};

function ProductList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current =
    STAGES.find(({ stage }) => stage === searchParams.get("stage")) ??
    STAGES[0];
  const { stage } = current;
  const q = searchParams.get("q") ?? "";
  const page = Math.max(1, Math.trunc(Number(searchParams.get("page"))) || 1);
  const { data, error, isPending, isPlaceholderData, refetch } = useProducts(
    stage,
    q,
    page,
  );
  const counts = useStageCounts(q).data;

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  // Pasa al borrar el último producto de la última página.
  const isPastEnd = Boolean(data) && !isPlaceholderData && page > lastPage;

  useEffect(() => {
    if (isPastEnd) router.replace(listUrl(stage, q, lastPage));
  }, [isPastEnd, lastPage, q, router, stage]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    router.push(listUrl(stage, String(value).trim(), 1));
  };

  return (
    <>
      <Tabs
        label="Etapas"
        tabs={STAGES.filter(
          (tab) =>
            tab.stage !== "MISSED" ||
            stage === "MISSED" ||
            (counts?.MISSED ?? 0) > 0,
        ).map((tab) => ({
          href: listUrl(tab.stage, q, 1),
          label: counts ? `${tab.label} (${counts[tab.stage]})` : tab.label,
          isActive: tab.stage === stage,
        }))}
      />
      <p className="mb-4 max-w-prose text-gray-600">{current.hint}</p>
      <form
        key={q}
        role="search"
        onSubmit={handleSearch}
        className="mb-6 flex flex-wrap gap-3"
      >
        <input
          name="q"
          type="search"
          defaultValue={q}
          aria-label="Buscar productos"
          placeholder="Buscar productos..."
          className={`${inputClass} max-w-sm`}
        />
        <Button type="submit" label="Buscar" variant="secondary" />
        {q && (
          <Link
            href={listUrl(stage, "", 1)}
            className="self-center text-blue-700 underline"
          >
            Quitar búsqueda
          </Link>
        )}
      </form>

      {error && (
        <ErrorMessage
          title="No pudimos cargar los productos"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {data && data.total === 0 && (
        <p>
          {q
            ? `En «${current.label}» no hay productos que coincidan con "${q}".`
            : current.empty}
        </p>
      )}
      {data && data.items.length > 0 && (
        <>
          {stage === "IN_STORE" ? (
            <ProductsTable products={data.items} />
          ) : (
            <ClosingGroups products={data.items} stage={stage} />
          )}
          <Pagination
            data={data}
            noun={["producto", "productos"]}
            onPage={(next) => router.push(listUrl(stage, q, next))}
          />
        </>
      )}
    </>
  );
}

export default function ProductsPage() {
  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-gray-800">Productos</h1>
        <Link href="/products/new" className={buttonClass()}>
          Agregar producto
        </Link>
      </div>
      <Suspense fallback={<p>Cargando...</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}
