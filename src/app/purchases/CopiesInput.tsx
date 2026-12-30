const MAX_COPIES = 1000;

/** Vacío cuenta como cero; `null` si no es una cantidad que la API acepte. */
export const parseCopies = (text: string): number | null => {
  const copies = Number(text);
  return Number.isInteger(copies) && copies >= 0 && copies <= MAX_COPIES
    ? copies
    : null;
};

export const COPIES_ERROR = `Escribe cantidades enteras de 0 a ${MAX_COPIES}.`;

interface CopiesInputProps {
  "aria-label": string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function CopiesInput({
  value,
  onChange,
  ...props
}: CopiesInputProps) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={MAX_COPIES}
      step={1}
      placeholder="0"
      value={value}
      aria-invalid={parseCopies(value) === null}
      onChange={(event) => onChange(event.target.value)}
      className="w-24 rounded border bg-white p-2 aria-invalid:border-red-600"
      {...props}
    />
  );
}
