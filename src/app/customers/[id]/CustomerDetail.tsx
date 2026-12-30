"use client";

import Link from "next/link";
import { useCustomer } from "@/app/hooks/useCustomers";
import Badge from "@/components/ui/Badge";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { formatDateTime } from "@/lib/dates";
import AddressesSection from "./AddressesSection";
import LinkAccountSection from "./LinkAccountSection";
import ProfileSection from "./ProfileSection";
import PullItemsSection from "./PullItemsSection";
import SubscriptionsSection from "./SubscriptionsSection";

export default function CustomerDetail({ id }: { id: string }) {
  const { data: customer, error, isPending, refetch } = useCustomer(id);

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <Link href="/customers" className="text-blue-700 underline">
        ← Clientes
      </Link>
      {error && (
        <ErrorMessage
          title="No pudimos cargar el cliente"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p className="mt-4">Cargando...</p>}
      {customer && (
        <div className="mt-4 flex flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="min-w-0 break-words text-2xl font-bold">
                {customer.name}
              </h1>
              {customer.trusted && <Badge label="De confianza" tone="green" />}
              <Badge
                label={customer.hasAccount ? "Con cuenta" : "Sin cuenta"}
                tone={customer.hasAccount ? "blue" : "gray"}
              />
            </div>
            <p className="mt-1 text-sm text-gray-600">
              Cliente desde {formatDateTime(customer.createdAt)}
            </p>
          </div>
          <PullItemsSection customer={customer} />
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <SubscriptionsSection
              customerId={customer.id}
              subscriptions={customer.pullList.subscriptions}
            />
            <div className="flex flex-col gap-6">
              <ProfileSection customer={customer} />
              <AddressesSection customer={customer} />
              {!customer.hasAccount && (
                <LinkAccountSection customer={customer} />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
