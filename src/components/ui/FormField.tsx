import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";

interface FormFieldProps extends ComponentPropsWithoutRef<"input"> {
  label: string;
  helperText?: string;
  error?: string;
  endAdornment?: ReactNode;
}

export default function FormField({
  label,
  helperText,
  error,
  endAdornment,
  id,
  className,
  type = "text",
  "aria-describedby": ariaDescribedBy,
  ...inputProps
}: FormFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = helperText ? `${inputId}-help` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, helperId, errorId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid gap-1.5">
      <label
        className="text-xs font-medium text-ink"
        htmlFor={inputId}
      >
        {label}
        {inputProps.required && (
          <span aria-hidden="true" className="ml-1 text-primary">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <input
          {...inputProps}
          id={inputId}
          type={type}
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : undefined}
          className={`h-11 w-full rounded-xl border border-border-light bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-subtle focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70 ${endAdornment ? "pr-11" : ""} ${className ?? ""}`}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>
      {helperText && !error && (
        <p className="text-xs text-muted" id={helperId}>
          {helperText}
        </p>
      )}
      {error && (
        <p className="text-xs text-red-700" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
