"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import Button, { buttonClass } from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { inputClass } from "@/components/ui/Field";
import { useProducts } from "./hooks/useProducts";
import ProductsTable from "./products/ProductsTable";

const listUrl = (q: string, page: number) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/?${query}` : "/";
};

function ProductList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const page = Math.max(1, Math.trunc(Number(searchParams.get("page"))) || 1);
  const { data, error, isPending, isPlaceholderData, refetch } = useProducts(
    q,
    page,
  );

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  // Pasa al borrar el último producto de la última página.
  const isPastEnd = Boolean(data) && !isPlaceholderData && page > lastPage;

  useEffect(() => {
    if (isPastEnd) router.replace(listUrl(q, lastPage));
  }, [isPastEnd, lastPage, q, router]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    router.push(listUrl(String(value).trim(), 1));
  };

  return (
    <>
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
          <Link href="/" className="self-center text-blue-700 underline">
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
          {q ? `No hay productos que coincidan con "${q}".` : "Aún no hay productos."}
        </p>
      )}
      {data && data.items.length > 0 && (
        <>
          <ProductsTable products={data.items} />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              label="Anterior"
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => router.push(listUrl(q, page - 1))}
            />
            <span className="text-sm">
              Página {data.page} de {lastPage} · {data.total}{" "}
              {data.total === 1 ? "producto" : "productos"}
            </span>
            <Button
              label="Siguiente"
              variant="secondary"
              size="sm"
              disabled={page >= lastPage}
              onClick={() => router.push(listUrl(q, page + 1))}
            />
          </div>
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
