interface QuantitySelectProps {
  value: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
  "aria-label": string;
}

const MAX_QUANTITY = 10;

export default function QuantitySelect({
  value,
  onChange,
  ...props
}: QuantitySelectProps) {
  return (
    <select
      value={value}
      onChange={({ target }) => onChange(Number(target.value))}
      className="rounded border bg-white p-2"
      {...props}
    >
      {Array.from({ length: MAX_QUANTITY }, (_, index) => (
        <option key={index} value={index + 1}>
          {index + 1}
        </option>
      ))}
    </select>
  );
}
