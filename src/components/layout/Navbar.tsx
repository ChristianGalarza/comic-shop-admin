"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSignOut } from "@/components/auth/useSignOut";
import Button from "@/components/ui/buttons/Button";

/** El primer grupo son los pasos de una preventa, en orden: por eso van numerados. */
const GROUPS = [
  {
    label: "Pasos de una preventa",
    isSequence: true,
    links: [
      { href: "/imports", label: "Importar catálogo", section: "/imports" },
      { href: "/foc", label: "Pedir a la distribuidora", section: "/foc" },
      { href: "/purchases", label: "Recibir", section: "/purchases" },
      { href: "/deliveries", label: "Entregar", section: "/deliveries" },
    ],
  },
  {
    label: "Tienda",
    isSequence: false,
    links: [
      { href: "/", label: "Productos", section: "/products" },
      { href: "/orders", label: "Pedidos de clientes", section: "/orders" },
      { href: "/customers", label: "Clientes", section: "/customers" },
    ],
  },
  {
    label: "Configuración",
    isSequence: false,
    links: [
      { href: "/creator", label: "Creadores", section: "/creator" },
      { href: "/publisher", label: "Editoriales", section: "/publisher" },
      { href: "/settings", label: "Ajustes", section: "/settings" },
    ],
  },
];

export default function Navbar({ email }: { email: string | undefined }) {
  const pathname = usePathname();
  const signOut = useSignOut();

  return (
    <header className="bg-gray-800 text-white">
      <nav
        aria-label="Principal"
        className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6"
      >
        <span className="font-bold">ZonaCómic Admin</span>
        <div className="order-last flex w-full flex-wrap gap-x-6 gap-y-2">
          {GROUPS.map(({ label: group, isSequence, links }) => {
            const List = isSequence ? "ol" : "ul";
            return (
              <List
                key={group}
                aria-label={group}
                className="flex flex-wrap gap-1"
              >
                {links.map(({ href, label, section }, index) => {
                  const isActive =
                    pathname === href || pathname.startsWith(section);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={isActive ? "page" : undefined}
                        className={`block rounded px-2.5 py-1.5 text-sm transition-colors ${
                          isActive
                            ? "bg-white text-gray-900"
                            : "hover:bg-gray-700"
                        }`}
                      >
                        {isSequence && `${index + 1}. `}
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </List>
            );
          })}
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden max-w-48 truncate text-sm text-gray-300 sm:inline">
            {email}
          </span>
          <Button
            label={signOut.isPending ? "Saliendo..." : "Salir"}
            variant="secondary"
            size="sm"
            disabled={signOut.isPending}
            onClick={() => signOut.mutate()}
          />
        </div>
      </nav>
    </header>
  );
}
