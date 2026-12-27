"use client";

import Link from "next/link";
import { useProduct } from "@/app/hooks/useProducts";
import ErrorMessage from "@/components/ui/ErrorMessage";
import ProductForm from "./ProductForm";
import VariantsSection from "./VariantsSection";

export default function ProductEditor({ id }: { id: number }) {
  const { data: product, error, isPending, refetch } = useProduct(id);

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <Link href="/" className="text-blue-700 underline">
        ← Productos
      </Link>
      {error && (
        <ErrorMessage
          title="No pudimos cargar el producto"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p className="mt-4">Cargando...</p>}
      {product && (
        <>
          <h1 className="mb-6 mt-4 text-2xl font-bold">{product.title}</h1>
          <ProductForm product={product} />
          <VariantsSection product={product} />
        </>
      )}
    </main>
  );
}
