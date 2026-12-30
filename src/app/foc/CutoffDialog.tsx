"use client";

import { useState } from "react";
import { useChangeCutoff } from "@/app/hooks/usePurchasing";
import Button from "@/components/ui/buttons/Button";
import Dialog from "@/components/ui/Dialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import { formatDay, storeToday } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { Closing } from "@/types/Purchasing";

interface CutoffDialogProps {
  closing: Closing;
  onClose: () => void;
}

export default function CutoffDialog({
  closing: { focDate, distributor, closesOn, customCutoff },
  onClose,
}: CutoffDialogProps) {
  const notify = useNotify();
  const changeCutoff = useChangeCutoff(focDate);
  const [day, setDay] = useState(closesOn);

  const save = (next: string | null) =>
    changeCutoff.mutate(
      { distributor, closesOn: next },
      {
        onSuccess: (saved) => {
          notify(
            "success",
            `Los clientes pueden reservar hasta el ${formatDay(saved.closesOn)}`,
          );
          onClose();
        },
      },
    );

  return (
    <Dialog
      title="Cambiar fecha límite para clientes"
      isPending={changeCutoff.isPending}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save(day);
        }}
      >
        <fieldset
          disabled={changeCutoff.isPending}
          className="flex flex-col gap-4"
        >
          <p>
            {DISTRIBUTOR_LABELS[distributor]} deja de recibir pedidos el{" "}
            <strong>{formatDay(focDate)}</strong> (FOC). Los clientes pueden
            reservar hasta ese día como máximo.
          </p>
          <Field
            id="closesOn"
            label="Los clientes reservan hasta"
            hint="Cierra a las 11:59 p.m. de ese día. Solo cambia este cierre."
          >
            <input
              id="closesOn"
              type="date"
              required
              min={storeToday()}
              max={focDate}
              value={day}
              onChange={({ target }) => setDay(target.value)}
              className={inputClass}
            />
          </Field>
          {changeCutoff.error && (
            <ErrorMessage
              title="No se cambió la fecha"
              error={changeCutoff.error}
            />
          )}
          <div className="flex flex-wrap justify-end gap-3">
            {customCutoff && (
              <div className="mr-auto">
                <Button
                  label="Usar la fecha general"
                  variant="secondary"
                  onClick={() => save(null)}
                />
              </div>
            )}
            <Button label="Volver" variant="secondary" onClick={onClose} />
            <Button
              type="submit"
              label={changeCutoff.isPending ? "Guardando..." : "Guardar fecha"}
              disabled={day === closesOn}
            />
          </div>
        </fieldset>
      </form>
    </Dialog>
  );
}
