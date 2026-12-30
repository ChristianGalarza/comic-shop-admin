"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Tabs from "@/components/ui/Tabs";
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
      <Tabs
        label="Entregas"
        tabs={TABS.map(({ href, label, isHistory }) => ({
          href,
          label,
          isActive: isHistory === showsHistory,
        }))}
      />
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
