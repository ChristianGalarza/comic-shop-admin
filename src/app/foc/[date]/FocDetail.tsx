"use client";

import Link from "next/link";
import { useState } from "react";
import { useFoc } from "@/app/hooks/usePurchasing";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { formatCutoff, formatDay, storeToday } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { Distributor } from "@/types/Catalog";
import CutoffDialog from "../CutoffDialog";
import FocOrder from "./FocOrder";
import UnpaidCustomers from "./UnpaidCustomers";

interface FocDetailProps {
  focDate: string;
  distributor: Distributor;
}

export default function FocDetail({ focDate, distributor }: FocDetailProps) {
  const { data: foc, error, isPending, refetch } = useFoc(focDate, distributor);
  const [isChanging, setIsChanging] = useState(false);

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <Link href="/foc" className="text-blue-700 underline">
        ← Pedir a la distribuidora
      </Link>
      <h1 className="mt-4 text-2xl font-bold">
        Pedido a {DISTRIBUTOR_LABELS[distributor]}, FOC del {formatDay(focDate)}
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
          <dl className="mb-6 mt-4 grid gap-4 rounded-lg bg-gray-100 p-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-gray-600">
                Fecha límite para clientes
              </dt>
              <dd className="mt-1 flex flex-wrap items-center gap-3 font-medium">
                {formatCutoff(foc.closesAt)}
                {focDate >= storeToday() && (
                  <Button
                    label="Cambiar fecha"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsChanging(true)}
                  />
                )}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-gray-600">
                FOC: fecha límite de la distribuidora
              </dt>
              <dd className="mt-1 font-medium">{formatDay(focDate)}</dd>
            </div>
          </dl>
          {isChanging && (
            <CutoffDialog closing={foc} onClose={() => setIsChanging(false)} />
          )}
          <div className="flex flex-col gap-8">
            <FocOrder foc={foc} />
            <UnpaidCustomers foc={foc} />
          </div>
        </>
      )}
    </main>
  );
}
