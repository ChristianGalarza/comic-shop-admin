"use client";

import { useState } from "react";
import { useDeletePerson, usePersons } from "@/app/hooks/usePersons";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useNotify } from "@/components/ui/Notices";
import styles from "@/components/ui/table.module.scss";
import type { Person } from "@/types/Person";
import CreatorForm from "./CreatorForm";

export default function CreatorPage() {
  const { data: persons, error, isPending, refetch } = usePersons();
  const [editing, setEditing] = useState<Person | "new" | null>(null);
  const [deleting, setDeleting] = useState<Person | null>(null);
  const notify = useNotify();
  const deletePerson = useDeletePerson();

  const closeDelete = () => {
    setDeleting(null);
    deletePerson.reset();
  };

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Creadores</h1>
        <Button label="Agregar creador" onClick={() => setEditing("new")} />
      </div>
      {error && (
        <ErrorMessage
          title="No pudimos cargar los creadores"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {persons?.length === 0 && <p>Aún no hay creadores.</p>}
      {persons && persons.length > 0 && (
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className={`${styles.table} w-full`}>
            <thead className="bg-gray-800 text-sm uppercase text-white">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Escritor</th>
                <th className="px-4 py-3 text-left">Dibujante</th>
                <th className="px-4 py-3 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {persons.map((person) => (
                <tr key={person.id} className="transition hover:bg-gray-100">
                  <td className="px-4 py-3">{person.name}</td>
                  <td className="px-4 py-3">{person.isWriter ? "Sí" : "No"}</td>
                  <td className="px-4 py-3">{person.isDrawer ? "Sí" : "No"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button
                        label="Editar"
                        aria-label={`Editar ${person.name}`}
                        size="sm"
                        onClick={() => setEditing(person)}
                      />
                      <Button
                        label="Eliminar"
                        aria-label={`Eliminar ${person.name}`}
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleting(person)}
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
        <CreatorForm
          person={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Eliminar creador"
          confirmLabel="Eliminar"
          isPending={deletePerson.isPending}
          error={deletePerson.error}
          onClose={closeDelete}
          onConfirm={() =>
            deletePerson.mutate(deleting.id, {
              onSuccess: () => {
                notify("success", `"${deleting.name}" eliminado`);
                closeDelete();
              },
            })
          }
        >
          <p>
            Se borrará a <strong>{deleting.name}</strong>. Si aparece en algún
            producto, no se podrá eliminar.
          </p>
        </ConfirmDialog>
      )}
    </main>
  );
}
