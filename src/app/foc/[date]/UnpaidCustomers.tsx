import Link from "next/link";
import { buttonClass } from "@/components/ui/buttons/Button";
import { formatCutoff } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { unpaidUrl } from "@/lib/whatsapp";
import type { FocDetail } from "@/types/Purchasing";

export default function UnpaidCustomers({
  foc: { unpaid, closesAt },
}: {
  foc: FocDetail;
}) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-bold">Clientes sin pagar</h2>
      {unpaid.length === 0 ? (
        <p>Nadie tiene números pendientes de pago.</p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-2xl bg-white px-4 shadow-xl sm:px-6">
          {unpaid.map(({ userId, name, phone, titles, totalCents }) => (
            <li
              key={userId}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div className="min-w-0 flex-1 break-words">
                <p>
                  <Link
                    href={`/customers/${userId}`}
                    className="font-semibold text-blue-700 underline"
                  >
                    {name}
                  </Link>{" "}
                  · {formatMoney(totalCents)}
                </p>
                <p className="text-sm text-gray-600">{titles.join(", ")}</p>
              </div>
              {phone ? (
                <a
                  href={unpaidUrl(
                    { name, phone },
                    formatCutoff(closesAt),
                    titles,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Recordar a ${name} por WhatsApp`}
                  className={buttonClass("secondary", "sm")}
                >
                  Recordar por WhatsApp
                </a>
              ) : (
                <span className="text-sm text-gray-600">Sin teléfono</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
