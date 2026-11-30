import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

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
      <Label className="text-sm font-medium text-ink" htmlFor={inputId}>
        {label}
      </Label>
      <div className="relative">
        <Input
          {...inputProps}
          id={inputId}
          type={type}
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : undefined}
          className={cn(
            "h-11 w-full rounded-xl border-input bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-subtle focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70",
            endAdornment && "pr-11",
            className
          )}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>
      {helperText && !error && (
        <p className="text-xs text-muted-foreground" id={helperId}>
          {helperText}
        </p>
      )}
      {error && (
        <p className="text-xs text-destructive" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
