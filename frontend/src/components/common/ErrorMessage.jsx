import { AlertCircle } from "lucide-react";
import Button from "./Button";

export default function ErrorMessage({
  message,
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="
        rounded-xl border border-red-200
        bg-red-50 p-5
      "
    >
      <div className="flex items-center gap-2">
        <AlertCircle
          size={20}
          className="shrink-0 text-red-600"
        />

        <p className="text-sm text-red-700">
          {message}
        </p>
      </div>

      {onRetry && (
        <Button
          variant="outline"
          className="mt-4"
          onClick={onRetry}
        >
          Try Again
        </Button>
      )}
    </div>
  );
}