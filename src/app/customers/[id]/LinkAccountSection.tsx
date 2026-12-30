"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCustomers, useLinkCustomer } from "@/app/hooks/useCustomers";
import { useDebounced } from "@/app/hooks/useDebounced";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import type { CustomerDetail, CustomerSummary } from "@/types/Customer";
import { cardClass } from "./card";

const contact = ({ email, phone }: CustomerSummary) =>
  [email, phone].filter(Boolean).join(" · ") || "Sin correo ni teléfono";

export default function LinkAccountSection({
  customer,
}: {
  customer: CustomerDetail;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [account, setAccount] = useState<CustomerSummary | null>(null);
  const q = useDebounced(search.trim());
  const notify = useNotify();
  const link = useLinkCustomer(customer.id);
  const { data, error, isPending, refetch } = useCustomers(q, 1, q !== "");
  const accounts = data?.items.filter(({ hasAccount }) => hasAccount);

  const closeConfirm = () => {
    setAccount(null);
    link.reset();
  };

  return (
    <section className={cardClass}>
      <h2 className="mb-1 text-lg font-bold">Vincular a una cuenta</h2>
      <p className="mb-4 text-sm text-gray-600">
        Si ya se registró en la tienda, pasa todo lo suyo a esa cuenta.
      </p>
      <Field id="account-search" label="Cuenta del cliente">
        <input
          id="account-search"
          type="search"
          autoComplete="off"
          value={search}
          placeholder="Nombre, correo o teléfono..."
          onChange={(event) => setSearch(event.target.value)}
          className={inputClass}
        />
      </Field>
      {q !== "" && (
        <div className="mt-3" aria-live="polite">
          {error && (
            <ErrorMessage
              title="No pudimos buscar cuentas"
              error={error}
              onRetry={refetch}
            />
          )}
          {isPending && <p>Buscando...</p>}
          {accounts?.length === 0 && (
            <p>No encontramos clientes con cuenta que coincidan.</p>
          )}
          {accounts && accounts.length > 0 && (
            <ul className="flex flex-col divide-y divide-gray-200">
              {accounts.map((option) => (
                <li key={option.id} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1 break-words">
                    <p className="font-medium">{option.name}</p>
                    <p className="text-sm text-gray-600">{contact(option)}</p>
                  </div>
                  <Button
                    label="Vincular"
                    aria-label={`Vincular a ${option.name}`}
                    size="sm"
                    onClick={() => setAccount(option)}
                  />
                </li>
              ))}
            </ul>
          )}
          {data && data.total > data.items.length && (
            <p className="mt-2 text-sm text-gray-600">
              Hay más clientes que coinciden. Escribe más para acotar.
            </p>
          )}
        </div>
      )}

      {account && (
        <ConfirmDialog
          title="Vincular a una cuenta"
          confirmLabel="Vincular"
          isPending={link.isPending}
          error={link.error}
          onClose={closeConfirm}
          onConfirm={() =>
            link.mutate(account.id, {
              onSuccess: ({ id, name }) => {
                notify("success", `Cliente vinculado a la cuenta de "${name}"`);
                router.replace(`/customers/${id}`);
              },
            })
          }
        >
          <p>
            Los pedidos, series, direcciones y entregas de{" "}
            <strong>{customer.name}</strong> pasarán a la cuenta de{" "}
            <strong>{account.name}</strong> ({contact(account)}), y este cliente
            se borrará.
          </p>
          <p className="mt-3 font-semibold">No se puede deshacer.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
