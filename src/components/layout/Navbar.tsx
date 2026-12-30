"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSignOut } from "@/components/auth/useSignOut";
import Button from "@/components/ui/buttons/Button";

/** En el orden del trabajo: del catálogo a la entrega, y al final lo que casi no cambia. */
const LINKS = [
  { href: "/imports", label: "Catálogo", section: "/imports" },
  { href: "/", label: "Productos", section: "/products" },
  { href: "/customers", label: "Clientes", section: "/customers" },
  { href: "/orders", label: "Pedidos", section: "/orders" },
  { href: "/foc", label: "Cierres FOC", section: "/foc" },
  { href: "/purchases", label: "Compras", section: "/purchases" },
  { href: "/deliveries", label: "Entregas", section: "/deliveries" },
  { href: "/creator", label: "Creadores", section: "/creator" },
  { href: "/publisher", label: "Editoriales", section: "/publisher" },
  { href: "/settings", label: "Ajustes", section: "/settings" },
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
        <div className="order-last flex w-full flex-wrap gap-1">
          {LINKS.map(({ href, label, section }) => {
            const isActive = pathname === href || pathname.startsWith(section);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded px-2.5 py-1.5 text-sm transition-colors ${
                  isActive ? "bg-white text-gray-900" : "hover:bg-gray-700"
                }`}
              >
                {label}
              </Link>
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
