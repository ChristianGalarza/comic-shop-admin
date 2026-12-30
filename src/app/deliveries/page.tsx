"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import DeliveryHistory from "./DeliveryHistory";
import PendingDeliveries from "./PendingDeliveries";

const TABS = [
  { href: "/deliveries", label: "Por entregar", isHistory: false },
  { href: "/deliveries?tab=history", label: "Historial", isHistory: true },
];

function Deliveries() {
  const searchParams = useSearchParams();
  const showsHistory = searchParams.get("tab") === "history";
  const page = Math.max(1, Math.trunc(Number(searchParams.get("page"))) || 1);

  return (
    <>
      <nav aria-label="Entregas" className="mb-6 flex gap-2 border-b">
        {TABS.map(({ href, label, isHistory }) => {
          const isActive = isHistory === showsHistory;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`-mb-px border-b-2 px-3 py-2 ${
                isActive
                  ? "border-blue-700 font-semibold text-blue-700"
                  : "border-transparent hover:border-gray-400"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {showsHistory ? <DeliveryHistory page={page} /> : <PendingDeliveries />}
    </>
  );
}

export default function DeliveriesPage() {
  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="mb-4 text-2xl font-bold">Entregas</h1>
      <Suspense fallback={<p>Cargando...</p>}>
        <Deliveries />
      </Suspense>
    </main>
  );
}
