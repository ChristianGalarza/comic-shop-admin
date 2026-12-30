"use client";

import { Suspense } from "react";
import CatalogBrowser from "./CatalogBrowser";
import ImportPanel from "./ImportPanel";

export default function ImportsPage() {
  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Importar catálogo</h1>
      <ImportPanel />
      <Suspense fallback={<p>Cargando...</p>}>
        <CatalogBrowser />
      </Suspense>
    </main>
  );
}
