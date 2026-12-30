"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCustomers } from "@/app/hooks/useCustomers";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { inputClass } from "@/components/ui/Field";
import Pagination from "@/components/ui/Pagination";
import styles from "@/components/ui/table.module.scss";
import type { CustomerSummary } from "@/types/Customer";
import NewCustomerForm from "./NewCustomerForm";

const HEADERS = ["Cliente", "Teléfono", "Correo", "Series", "Tipo"];

const listUrl = (q: string, page: number) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/customers?${query}` : "/customers";
};

function CustomerList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const page = Math.max(1, Math.trunc(Number(searchParams.get("page"))) || 1);
  const { data, error, isPending, isPlaceholderData, refetch } = useCustomers(
    q,
    page,
  );

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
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
          aria-label="Buscar clientes"
          placeholder="Nombre, correo o teléfono..."
          className={`${inputClass} max-w-sm`}
        />
        <Button type="submit" label="Buscar" variant="secondary" />
        {q && (
          <Link
            href="/customers"
            className="self-center text-blue-700 underline"
          >
            Quitar búsqueda
          </Link>
        )}
      </form>

      {error && (
        <ErrorMessage
          title="No pudimos cargar los clientes"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {data && data.total === 0 && (
        <p>
          {q
            ? `No hay clientes que coincidan con "${q}".`
            : "Aún no hay clientes."}
        </p>
      )}
      {data && data.items.length > 0 && (
        <>
          <CustomersTable customers={data.items} />
          <Pagination
            data={data}
            noun={["cliente", "clientes"]}
            onPage={(next) => router.push(listUrl(q, next))}
          />
        </>
      )}
    </>
  );
}

function CustomersTable({ customers }: { customers: CustomerSummary[] }) {
  return (
    <div className="overflow-x-auto rounded-lg shadow-md">
      <table className={`${styles.table} w-full`}>
        <thead className="bg-gray-800 text-sm uppercase text-white">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} className="px-4 py-3 text-left">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id} className="transition hover:bg-gray-100">
              <td className="px-4 py-3">
                <Link
                  href={`/customers/${customer.id}`}
                  className="font-semibold text-blue-700 underline"
                >
                  {customer.name}
                </Link>
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                {customer.phone ?? "—"}
              </td>
              <td className="px-4 py-3">{customer.email ?? "—"}</td>
              <td className="px-4 py-3">{customer.activeSubscriptions}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {customer.trusted && (
                    <Badge label="De confianza" tone="green" />
                  )}
                  <Badge
                    label={customer.hasAccount ? "Con cuenta" : "Sin cuenta"}
                    tone={customer.hasAccount ? "blue" : "gray"}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CustomersPage() {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Clientes</h1>
        <Button label="Agregar cliente" onClick={() => setIsAdding(true)} />
      </div>
      <Suspense fallback={<p>Cargando...</p>}>
        <CustomerList />
      </Suspense>
      {isAdding && <NewCustomerForm onClose={() => setIsAdding(false)} />}
    </main>
  );
}
