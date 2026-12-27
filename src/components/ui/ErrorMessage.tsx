import { getErrorMessage } from "@/lib/errors";
import Button from "./buttons/Button";

interface ErrorMessageProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}

export default function ErrorMessage({
  error,
  title,
  onRetry,
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="my-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800"
    >
      {title && <p className="font-semibold">{title}</p>}
      <p className="break-words">{getErrorMessage(error)}</p>
      {onRetry && (
        <div className="mt-3">
          <Button
            label="Reintentar"
            variant="secondary"
            size="sm"
            onClick={onRetry}
          />
        </div>
      )}
    </div>
  );
}
