interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export const inputClass = "border rounded w-full p-2 bg-white";

export default function Field({ id, label, error, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block mb-1 font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-gray-600 text-sm mt-1">{hint}</p>}
      {error && (
        <p role="alert" className="text-red-600 text-sm mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
