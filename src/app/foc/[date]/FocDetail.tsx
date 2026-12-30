"use client";

import Link from "next/link";
import { useFoc } from "@/app/hooks/usePurchasing";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { formatCutoff, formatDay } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { Distributor } from "@/types/Catalog";
import FocOrder from "./FocOrder";
import UnpaidCustomers from "./UnpaidCustomers";

interface FocDetailProps {
  focDate: string;
  distributor: Distributor;
}

export default function FocDetail({ focDate, distributor }: FocDetailProps) {
  const { data: foc, error, isPending, refetch } = useFoc(focDate, distributor);

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <Link href="/foc" className="text-blue-700 underline">
        ← Cierre FOC
      </Link>
      <h1 className="mt-4 text-2xl font-bold">
        {DISTRIBUTOR_LABELS[distributor]}, FOC del {formatDay(focDate)}
      </h1>
      {error && (
        <ErrorMessage
          title="No pudimos cargar el cierre"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p className="mt-4">Cargando...</p>}
      {foc && (
        <>
          <p className="mb-6 mt-1 text-gray-600">
            Corte de la tienda: {formatCutoff(foc.closesAt)}
          </p>
          <div className="flex flex-col gap-8">
            <FocOrder foc={foc} />
            <UnpaidCustomers foc={foc} />
          </div>
        </>
      )}
    </main>
  );
}
