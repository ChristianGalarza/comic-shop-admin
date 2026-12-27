"use client";

import { useState } from "react";
import { useDeletePublisher, usePublishers } from "@/app/hooks/usePublishers";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useNotify } from "@/components/ui/Notices";
import styles from "@/components/ui/table.module.scss";
import type { Publisher } from "@/types/Publisher";
import PublisherForm from "./PublisherForm";

export default function PublisherPage() {
  const { data: publishers, error, isPending, refetch } = usePublishers();
  const [editing, setEditing] = useState<Publisher | "new" | null>(null);
  const [deleting, setDeleting] = useState<Publisher | null>(null);
  const notify = useNotify();
  const deletePublisher = useDeletePublisher();

  const closeDelete = () => {
    setDeleting(null);
    deletePublisher.reset();
  };

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Editoriales</h1>
        <Button label="Agregar editorial" onClick={() => setEditing("new")} />
      </div>
      {error && (
        <ErrorMessage
          title="No pudimos cargar las editoriales"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {publishers?.length === 0 && <p>Aún no hay editoriales.</p>}
      {publishers && publishers.length > 0 && (
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className={`${styles.table} w-full`}>
            <thead className="bg-gray-800 text-sm uppercase text-white">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {publishers.map((publisher) => (
                <tr key={publisher.id} className="transition hover:bg-gray-100">
                  <td className="px-4 py-3">{publisher.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        label="Editar"
                        aria-label={`Editar ${publisher.name}`}
                        size="sm"
                        onClick={() => setEditing(publisher)}
                      />
                      <Button
                        label="Eliminar"
                        aria-label={`Eliminar ${publisher.name}`}
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleting(publisher)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <PublisherForm
          publisher={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Eliminar editorial"
          confirmLabel="Eliminar"
          isPending={deletePublisher.isPending}
          error={deletePublisher.error}
          onClose={closeDelete}
          onConfirm={() =>
            deletePublisher.mutate(deleting.id, {
              onSuccess: () => {
                notify("success", `Editorial "${deleting.name}" eliminada`);
                closeDelete();
              },
            })
          }
        >
          <p>
            Se borrará <strong>{deleting.name}</strong>. Si tiene productos, no
            se podrá eliminar.
          </p>
        </ConfirmDialog>
      )}
    </main>
  );
}
