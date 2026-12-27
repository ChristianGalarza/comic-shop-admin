"use client";

import { useState } from "react";
import { IMAGE_TYPES, validateImages } from "@/lib/images";
import Field, { inputClass } from "./Field";

interface ImageInputProps {
  id: string;
  label: string;
  disabled: boolean;
  onSelect: (files: File[]) => void;
}

export default function ImageInput({
  id,
  label,
  disabled,
  onSelect,
}: ImageInputProps) {
  const [error, setError] = useState<string | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Permite volver a elegir el mismo archivo.
    event.target.value = "";
    if (files.length === 0) return;

    const invalid = validateImages(files);
    setError(invalid);
    if (!invalid) onSelect(files);
  };

  return (
    <Field
      id={id}
      label={label}
      hint="JPG, PNG o WebP, máximo 5 MB cada una. Puedes elegir varias."
      error={error ?? undefined}
    >
      <input
        id={id}
        type="file"
        multiple
        accept={IMAGE_TYPES.join(",")}
        disabled={disabled}
        onChange={handleChange}
        className={inputClass}
      />
    </Field>
  );
}
