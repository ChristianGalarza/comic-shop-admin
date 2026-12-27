import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <h1 className="mb-4 mt-12 text-2xl font-bold">Página no encontrada</h1>
      <Link href="/" className="text-blue-700 underline">
        Ir a productos
      </Link>
    </main>
  );
}
