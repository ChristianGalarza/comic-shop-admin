"use client";

import { useEffect, useRef } from "react";

interface DialogProps {
  title: string;
  /** Mientras hay una petición en curso no se puede cerrar. */
  isPending: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** Se muestra al montarse: el padre lo renderiza solo cuando debe estar abierto. */
export default function Dialog({
  title,
  isPending,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-6 text-foreground shadow-xl backdrop:bg-black/50"
    >
      <h2 className="mb-4 text-xl font-bold">{title}</h2>
      {children}
    </dialog>
  );
}
