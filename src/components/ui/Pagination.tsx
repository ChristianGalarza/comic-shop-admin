import type { Page } from "@/types/HttpResponse";
import Button from "./buttons/Button";

interface PaginationProps {
  data: Page<unknown>;
  noun: [singular: string, plural: string];
  onPage: (page: number) => void;
}

export default function Pagination({
  data: { page, pageSize, total },
  noun: [singular, plural],
  onPage,
}: PaginationProps) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Button
        label="Anterior"
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      />
      <span className="text-sm">
        Página {page} de {lastPage} · {total} {total === 1 ? singular : plural}
      </span>
      <Button
        label="Siguiente"
        variant="secondary"
        size="sm"
        disabled={page >= lastPage}
        onClick={() => onPage(page + 1)}
      />
    </div>
  );
}
