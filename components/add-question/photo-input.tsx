"use client";

import { useState, type ReactNode } from "react";

type PhotoInputProps = {
  onPick: (file: File) => void;
  disabled: boolean;
  className: string;
  children: ReactNode;
};

// A real file input inside its label: works with keyboard and screen readers,
// and phones offer both the camera and the gallery. Files can be dropped too.
export function PhotoInput({ onPick, disabled, className, children }: PhotoInputProps) {
  const [dragging, setDragging] = useState(false);

  function pick(files: FileList | null) {
    const file = files?.[0];
    if (file && !disabled) onPick(file);
  }

  return (
    <label
      className={`border border-dashed transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ac ${
        dragging ? "border-ac" : "border-ln"
      } ${disabled ? "cursor-wait" : "cursor-pointer hover:border-mu"} ${className}`}
      onDragOver={(event) => {
        event.preventDefault(); // otherwise the browser opens the dropped file
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        pick(event.dataTransfer.files);
      }}
    >
      <input
        type="file"
        // Windows does not know that .heic is an image, so it is listed by name.
        accept="image/*,.heic,.heif"
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          pick(event.target.files);
          event.target.value = ""; // picking the same file again must work
        }}
      />
      {children}
    </label>
  );
}
