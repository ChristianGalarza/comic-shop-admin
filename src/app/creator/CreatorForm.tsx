"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSavePerson } from "@/app/hooks/usePersons";
import Button from "@/components/ui/buttons/Button";
import Dialog from "@/components/ui/Dialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import type { Person } from "@/types/Person";
import { PersonFormData, personSchema } from "@/types/zod/PersonFormData";

interface CreatorFormProps {
  person?: Person;
  onClose: () => void;
}

export default function CreatorForm({ person, onClose }: CreatorFormProps) {
  const notify = useNotify();
  const savePerson = useSavePerson();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonFormData>({
    resolver: zodResolver(personSchema),
    defaultValues: {
      name: person?.name ?? "",
      isWriter: person?.isWriter ?? false,
      isDrawer: person?.isDrawer ?? false,
    },
  });

  const onSubmit = (body: PersonFormData) =>
    savePerson.mutate(
      { id: person?.id, body },
      {
        onSuccess: () => {
          notify("success", `"${body.name}" guardado`);
          onClose();
        },
      },
    );

  return (
    <Dialog
      title={person ? "Editar creador" : "Agregar creador"}
      isPending={savePerson.isPending}
      onClose={onClose}
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
      >
        <Field id="name" label="Nombre" error={errors.name?.message}>
          <input id="name" {...register("name")} className={inputClass} />
        </Field>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("isWriter")} />
            Escritor
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("isDrawer")} />
            Dibujante (también portadas)
          </label>
          {errors.isWriter && (
            <p role="alert" className="text-sm text-red-600">
              {errors.isWriter.message}
            </p>
          )}
        </div>
        {savePerson.isError && <ErrorMessage error={savePerson.error} />}
        <div className="flex justify-end gap-3">
          <Button
            label="Volver"
            variant="secondary"
            onClick={onClose}
            disabled={savePerson.isPending}
          />
          <Button
            type="submit"
            label={savePerson.isPending ? "Guardando..." : "Guardar"}
            disabled={savePerson.isPending}
          />
        </div>
      </form>
    </Dialog>
  );
}
