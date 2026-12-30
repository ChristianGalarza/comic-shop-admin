import Link from "next/link";

export interface Tab {
  href: string;
  label: string;
  isActive: boolean;
}

/** Cada pestaña es una URL: se puede enlazar y funciona el botón de atrás. */
export default function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <nav
      aria-label={label}
      className="mb-6 flex flex-wrap gap-x-2 border-b border-gray-300"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.isActive ? "page" : undefined}
          className={`-mb-px border-b-2 px-3 py-2 ${
            tab.isActive
              ? "border-blue-700 font-semibold text-blue-700"
              : "border-transparent hover:border-gray-400"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
