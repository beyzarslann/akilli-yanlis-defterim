import type { ComponentProps } from "react";

type FieldProps = ComponentProps<"input"> & {
  name: string;
  label: string;
  hint?: string;
  errors?: string[];
};

// Label + input + hint/error, wired for screen readers:
// the error is announced with the input (aria-describedby, aria-invalid).
export function Field({ name, label, hint, errors, className = "", ...props }: FieldProps) {
  const id = `field-${name}`;
  const error = errors?.[0];
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-11 rounded-control border border-ln bg-sf2 px-3.5 text-tx placeholder:text-mu aria-invalid:border-ac2 ${className}`.trim()}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="text-sm text-ac2">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-mu">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
