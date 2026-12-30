"use client";

import Link from "next/link";
import { useState } from "react";
import CutoffDialog from "@/app/foc/CutoffDialog";
import { useFocWeeks } from "@/app/hooks/usePurchasing";
import Badge from "@/components/ui/Badge";
import Button, { buttonClass } from "@/components/ui/buttons/Button";
import styles from "@/components/ui/table.module.scss";
import { formatCutoffDay, formatDay, storeToday } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { ListedProduct, ProductStage } from "@/types/Product";
import type { Closing } from "@/types/Purchasing";
import { priceRange } from "./priceRange";
import ProductActions from "./ProductActions";
import ProductCell from "./ProductCell";

type ClosingStage = Exclude<ProductStage, "IN_STORE">;

interface Group {
  key: string;
  /** Los productos importados siempre lo tienen. */
  focDate: string;
  products: ListedProduct[];
}

/** La lista ya viene ordenada por FOC. */
function groupByClosing(products: ListedProduct[]): Group[] {
  const groups = new Map<string, Group>();
  for (const product of products) {
    const focDate = product.focDate!.slice(0, 10);
    const key = `${product.supply.distributor} ${focDate}`;
    const group = groups.get(key) ?? { key, focDate, products: [] };
    group.products.push(product);
    groups.set(key, group);
  }
  return [...groups.values()];
}

/** Productos de la distribuidora que no han llegado, juntos por fecha de cierre. */
export default function ClosingGroups({
  products,
  stage,
}: {
  products: ListedProduct[];
  stage: ClosingStage;
}) {
  const weeks = useFocWeeks();
  const [changing, setChanging] = useState<Closing | null>(null);

  return (
    <div className="flex flex-col gap-10">
      {groupByClosing(products).map((group) => (
        <ClosingSection
          key={group.key}
          group={group}
          stage={stage}
          closing={weeks.data?.find(
            ({ focDate, distributor }) =>
              focDate === group.focDate &&
              distributor === group.products[0].supply.distributor,
          )}
          onChangeCutoff={setChanging}
        />
      ))}
      {changing && (
        <CutoffDialog closing={changing} onClose={() => setChanging(null)} />
      )}
    </div>
  );
}

interface ClosingSectionProps {
  group: Group;
  stage: ClosingStage;
  /** Aún no carga, o cerró hace más de 30 días. */
  closing: Closing | undefined;
  onChangeCutoff: (closing: Closing) => void;
}

function ClosingSection({
  group: { focDate, products },
  stage,
  closing,
  onChangeCutoff,
}: ClosingSectionProps) {
  const { distributor } = products[0].supply;
  const name = distributor ? DISTRIBUTOR_LABELS[distributor] : "Distribuidora";
  const isPastFoc = focDate < storeToday();
  const purchaseOrderIds = [
    ...new Set(products.flatMap(({ supply }) => supply.purchaseOrderIds)),
  ];

  return (
    <section aria-label={`${name}, FOC del ${formatDay(focDate)}`}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold">
            {name} · FOC {formatDay(focDate)}
            {stage === "TO_ORDER" && isPastFoc && (
              <Badge label="El FOC ya pasó" tone="red" />
            )}
          </h2>
          {stage === "TO_ORDER" && closing && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p>
                {Date.parse(closing.closesAt) > Date.now()
                  ? "Los clientes reservan hasta el "
                  : "Cerró para los clientes el "}
                <strong>{formatCutoffDay(closing.closesAt)}</strong>
              </p>
              {!isPastFoc && (
                <Button
                  label="Cambiar fecha"
                  aria-label={`Cambiar fecha límite del FOC ${formatDay(focDate)}`}
                  variant="secondary"
                  size="sm"
                  onClick={() => onChangeCutoff(closing)}
                />
              )}
            </div>
          )}
        </div>
        {stage === "TO_ORDER" && distributor && (
          <Link
            href={`/foc/${focDate}?distributor=${distributor}`}
            className={buttonClass()}
          >
            Hacer pedido a {name}
          </Link>
        )}
        {stage === "ORDERED" && (
          <div className="flex flex-wrap gap-2">
            {purchaseOrderIds.map((id) => (
              <Link
                key={id}
                href={`/purchases/${id}`}
                className={buttonClass()}
              >
                Recibir pedido #{id}
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg shadow-md">
        <table className={`${styles.table} w-full`}>
          <thead className="bg-gray-800 text-sm uppercase text-white">
            <tr>
              <th className="px-3 py-3 text-left">Producto</th>
              <th className="px-3 py-3 text-left">Salida</th>
              <th className="px-3 py-3 text-left">Portadas</th>
              <th className="px-3 py-3 text-left">Precio</th>
              {stage === "TO_ORDER" && (
                <>
                  <th className="px-3 py-3 text-left">Pagadas</th>
                  <th className="px-3 py-3 text-left">Apartadas</th>
                </>
              )}
              {stage === "ORDERED" && (
                <th className="px-3 py-3 text-left">Copias pedidas</th>
              )}
              <th className="px-3 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="transition hover:bg-gray-100">
                <td className="min-w-56 px-3 py-3">
                  <ProductCell product={product}>
                    {product.publisher && (
                      <span className="text-sm text-gray-600">
                        {product.publisher.name}
                      </span>
                    )}
                    {product.arrivedAt && (
                      <Badge label="Ya llegaron otras copias" tone="green" />
                    )}
                    {!product.active && <Badge label="Inactivo" tone="gray" />}
                  </ProductCell>
                </td>
                <td className="whitespace-nowrap px-3 py-3">
                  {product.releaseDate ? formatDay(product.releaseDate) : "—"}
                </td>
                <td className="px-3 py-3">{product.variants.length}</td>
                <td className="whitespace-nowrap px-3 py-3">
                  {priceRange(product.variants)}
                </td>
                {stage === "TO_ORDER" && (
                  <>
                    <td className="px-3 py-3">{product.supply.paidCopies}</td>
                    <td className="px-3 py-3">
                      {product.supply.reservedCopies}
                    </td>
                  </>
                )}
                {stage === "ORDERED" && (
                  <td className="px-3 py-3">{product.supply.orderedCopies}</td>
                )}
                <td className="px-3 py-3">
                  <ProductActions product={product} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
