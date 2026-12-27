"use client";

import Button from "./buttons/Button";
import Dialog from "./Dialog";
import ErrorMessage from "./ErrorMessage";

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  variant?: "primary" | "danger";
  isPending: boolean;
  error: unknown;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

export default function ConfirmDialog({
  title,
  confirmLabel,
  variant = "danger",
  isPending,
  error,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <Dialog title={title} isPending={isPending} onClose={onClose}>
      {children}
      {error !== null && <ErrorMessage error={error} />}
      <div className="mt-6 flex justify-end gap-3">
        <Button
          label="Volver"
          variant="secondary"
          onClick={onClose}
          disabled={isPending}
        />
        <Button
          label={isPending ? "Procesando..." : confirmLabel}
          variant={variant}
          onClick={onConfirm}
          disabled={isPending}
        />
      </div>
    </Dialog>
  );
}
