"use client";

import { useState } from "react";
import { useSubscribe, useUnsubscribe } from "@/app/hooks/useCustomers";
import { useDebounced } from "@/app/hooks/useDebounced";
import { useSeriesSearch } from "@/app/hooks/useSeries";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import { formatDay } from "@/lib/dates";
import { getErrorMessage } from "@/lib/errors";
import type { SeriesSummary, Subscription } from "@/types/PullList";
import { cardClass } from "./card";
import QuantitySelect from "./QuantitySelect";

interface SubscriptionsSectionProps {
  customerId: string;
  subscriptions: Subscription[];
}

export default function SubscriptionsSection({
  customerId,
  subscriptions,
}: SubscriptionsSectionProps) {
  const [removing, setRemoving] = useState<Subscription | null>(null);
  const notify = useNotify();
  const unsubscribe = useUnsubscribe(customerId);

  const closeRemove = () => {
    setRemoving(null);
    unsubscribe.reset();
  };

  return (
    <section className={cardClass}>
      <h2 className="mb-4 text-lg font-bold">Series que sigue</h2>
      {subscriptions.length === 0 ? (
        <p>Todavía no sigue ninguna serie.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gray-200">
          {subscriptions.map((subscription) => (
            <li
              key={subscription.id}
              className="flex items-center gap-3 py-3 first:pt-0"
            >
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">
                  {subscription.series.name}
                </p>
                <p className="text-sm text-gray-600">
                  {subscription.series.publisherName} · {subscription.quantity}{" "}
                  {subscription.quantity === 1 ? "copia" : "copias"} por número
                </p>
              </div>
              <Button
                label="Dejar de seguir"
                aria-label={`Dejar de seguir ${subscription.series.name}`}
                variant="secondary"
                size="sm"
                onClick={() => setRemoving(subscription)}
              />
            </li>
          ))}
        </ul>
      )}

      <AddSeries customerId={customerId} subscriptions={subscriptions} />

      {removing && (
        <ConfirmDialog
          title="Dejar de seguir la serie"
          confirmLabel="Dejar de seguir"
          isPending={unsubscribe.isPending}
          error={unsubscribe.error}
          onClose={closeRemove}
          onConfirm={() =>
            unsubscribe.mutate(removing.id, {
              onSuccess: () => {
                notify("success", `Ya no sigue "${removing.series.name}"`);
                closeRemove();
              },
            })
          }
        >
          <p>
            Se quitarán de su pull list los números abiertos sin pagar de{" "}
            <strong>{removing.series.name}</strong>. Se conservan los pagados y
            los que ya pasaron su corte.
          </p>
        </ConfirmDialog>
      )}
    </section>
  );
}

const nextIssue = ({ next }: SeriesSummary) => {
  if (!next) return null;
  const issue = next.issueNumber ? `#${next.issueNumber}` : "Próximo número";
  return next.releaseDate ? `${issue}, ${formatDay(next.releaseDate)}` : issue;
};

function AddSeries({ customerId, subscriptions }: SubscriptionsSectionProps) {
  const [search, setSearch] = useState("");
  const [quantity, setQuantity] = useState(1);
  const q = useDebounced(search.trim());
  const notify = useNotify();
  const subscribe = useSubscribe(customerId);
  const { data, error, isPending, refetch } = useSeriesSearch(q);

  const add = (series: SeriesSummary) =>
    subscribe.mutate(
      { seriesId: series.id, quantity },
      {
        onSuccess: () => notify("success", `Ahora sigue "${series.name}"`),
        onError: (error) => notify("error", getErrorMessage(error)),
      },
    );

  return (
    <div className="mt-6 border-t pt-4">
      <h3 className="mb-3 font-bold">Agregar una serie</h3>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Field id="series-search" label="Serie">
            <input
              id="series-search"
              type="search"
              autoComplete="off"
              value={search}
              placeholder="Escribe el nombre..."
              onChange={(event) => setSearch(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <div>
          <span className="mb-1 block font-medium" aria-hidden="true">
            Copias
          </span>
          <QuantitySelect
            aria-label="Copias por número"
            value={quantity}
            onChange={setQuantity}
          />
        </div>
      </div>

      {q !== "" && (
        <div className="mt-3" aria-live="polite">
          {error && (
            <ErrorMessage
              title="No pudimos buscar series"
              error={error}
              onRetry={refetch}
            />
          )}
          {isPending && <p>Buscando...</p>}
          {data?.items.length === 0 && (
            <p>No hay series con catálogo reciente que coincidan.</p>
          )}
          {data && data.items.length > 0 && (
            <ul className="flex flex-col divide-y divide-gray-200">
              {data.items.map((series) => {
                const isFollowed = subscriptions.some(
                  (subscription) => subscription.series.id === series.id,
                );
                const next = nextIssue(series);
                return (
                  <li key={series.id} className="flex items-center gap-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-medium">{series.name}</p>
                      <p className="text-sm text-gray-600">
                        {series.publisherName}
                        {next && ` · ${next}`}
                      </p>
                    </div>
                    <Button
                      label={isFollowed ? "Cambiar copias" : "Agregar"}
                      aria-label={`${isFollowed ? "Cambiar copias de" : "Agregar"} ${series.name}`}
                      size="sm"
                      disabled={subscribe.isPending}
                      onClick={() => add(series)}
                    />
                  </li>
                );
              })}
            </ul>
          )}
          {data && data.total > data.items.length && (
            <p className="mt-2 text-sm text-gray-600">
              Hay {data.total} series. Escribe más para acotar.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
