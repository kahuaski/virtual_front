import { Input, type InputProps } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";

export interface FormFieldProps extends Omit<InputProps, "id"> {
  id: string;
  label: string;
  error?: string;
}

export function FormField({
  id,
  label,
  error,
  className = "",
  ...inputProps
}: FormFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`mt-2 ${className}`.trim()}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
