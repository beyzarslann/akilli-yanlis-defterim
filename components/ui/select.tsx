import type { ComponentProps } from "react";

type SelectProps = ComponentProps<"select"> & {
  name: string;
  label: string;
  error?: string;
};

// Label + select + error, wired for screen readers like Field.
export function Select({ name, label, error, className = "", ...props }: SelectProps) {
  const id = `field-${name}`;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-[46px] w-full rounded-control border border-ln bg-sf2 px-3 text-tx disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-ac2 ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-ac2">
          {error}
        </p>
      )}
    </div>
  );
}
