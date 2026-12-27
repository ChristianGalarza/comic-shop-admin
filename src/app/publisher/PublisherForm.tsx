"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSavePublisher } from "@/app/hooks/usePublishers";
import Button from "@/components/ui/buttons/Button";
import Dialog from "@/components/ui/Dialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import type { Publisher } from "@/types/Publisher";
import {
  PublisherFormData,
  publisherSchema,
} from "@/types/zod/PublisherFormData";

interface PublisherFormProps {
  publisher?: Publisher;
  onClose: () => void;
}

export default function PublisherForm({
  publisher,
  onClose,
}: PublisherFormProps) {
  const notify = useNotify();
  const savePublisher = useSavePublisher();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PublisherFormData>({
    resolver: zodResolver(publisherSchema),
    defaultValues: { name: publisher?.name ?? "" },
  });

  const onSubmit = (body: PublisherFormData) =>
    savePublisher.mutate(
      { id: publisher?.id, body },
      {
        onSuccess: () => {
          notify("success", `Editorial "${body.name}" guardada`);
          onClose();
        },
      },
    );

  return (
    <Dialog
      title={publisher ? "Editar editorial" : "Agregar editorial"}
      isPending={savePublisher.isPending}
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
        {savePublisher.isError && <ErrorMessage error={savePublisher.error} />}
        <div className="flex justify-end gap-3">
          <Button
            label="Volver"
            variant="secondary"
            onClick={onClose}
            disabled={savePublisher.isPending}
          />
          <Button
            type="submit"
            label={savePublisher.isPending ? "Guardando..." : "Guardar"}
            disabled={savePublisher.isPending}
          />
        </div>
      </form>
    </Dialog>
  );
}
