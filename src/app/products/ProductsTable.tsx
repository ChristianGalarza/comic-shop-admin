import Badge from "@/components/ui/Badge";
import styles from "@/components/ui/table.module.scss";
import { isPreorder } from "@/lib/dates";
import { PRODUCT_TYPE_LABELS } from "@/lib/labels";
import type { AdminProduct } from "@/types/Product";
import { priceRange } from "./priceRange";
import ProductActions from "./ProductActions";
import ProductCell from "./ProductCell";

const HEADERS = [
  "Producto",
  "Tipo",
  "Editorial",
  "Variantes",
  "Precio",
  "Stock",
  "Apartado",
  "Estado",
  "Acciones",
];

export default function ProductsTable({
  products,
}: {
  products: AdminProduct[];
}) {
  return (
    <div className="overflow-x-auto rounded-lg shadow-md">
      <table className={`${styles.table} w-full`}>
        <thead className="bg-gray-800 text-sm uppercase text-white">
          <tr>
            {HEADERS.map((header) => (
              <th key={header} className="px-3 py-3 text-left">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="transition hover:bg-gray-100">
              <td className="min-w-56 px-3 py-4">
                <ProductCell product={product}>
                  {isPreorder(product) && (
                    <Badge label="Preventa" tone="blue" />
                  )}
                  {product.featured && (
                    <Badge label="Destacado" tone="yellow" />
                  )}
                </ProductCell>
              </td>
              <td className="px-3 py-4">{PRODUCT_TYPE_LABELS[product.type]}</td>
              <td className="px-3 py-4">{product.publisher?.name ?? "—"}</td>
              <td className="px-3 py-4">{product.variants.length}</td>
              <td className="whitespace-nowrap px-3 py-4">
                {priceRange(product.variants)}
              </td>
              <td className="px-3 py-4">
                {product.variants.reduce((sum, v) => sum + v.stock, 0)}
              </td>
              <td className="px-3 py-4">
                {product.variants.reduce((sum, v) => sum + v.reserved, 0)}
              </td>
              <td className="px-3 py-4">
                <Badge
                  label={product.active ? "Activo" : "Inactivo"}
                  tone={product.active ? "green" : "gray"}
                />
              </td>
              <td className="px-3 py-4">
                <ProductActions product={product} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
