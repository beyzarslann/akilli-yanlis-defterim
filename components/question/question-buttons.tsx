"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { setLearnedAction, setSolutionReportedAction } from "@/app/(app)/soru/[id]/actions";
import { Button } from "@/components/ui/button";

// Sends the wanted value to the server. The page itself shows the result, so
// a button never claims something that was not saved.
function useSetting(action: (id: string, value: boolean) => Promise<string | null>, id: string) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function set(value: boolean) {
    if (pending) return;
    setError(null);
    startTransition(async () => {
      // Rejects when the server cannot be reached.
      const message = await action(id, value).catch(
        () => "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.",
      );
      startTransition(() => setError(message));
    });
  }
  return { pending, error, set };
}

// aria-disabled instead of disabled: a disabled button loses keyboard focus.
const pendingStyle = "aria-disabled:cursor-wait aria-disabled:opacity-60";

export function LearnedButton({ id, learned }: { id: string; learned: boolean }) {
  const { pending, error, set } = useSetting(setLearnedAction, id);
  return (
    <>
      <Button
        variant={learned ? "primary" : "ghost"}
        aria-pressed={learned}
        aria-disabled={pending}
        onClick={() => set(!learned)}
        className={`min-h-[46px] ${pendingStyle}`}
      >
        {learned && <Check aria-hidden size={18} />}
        Öğrendim
      </Button>
      <ErrorText>{error}</ErrorText>
    </>
  );
}

export function ReportSolutionButton({ id, reported }: { id: string; reported: boolean }) {
  const { pending, error, set } = useSetting(setSolutionReportedAction, id);
  return (
    <>
      <Button
        variant="ghost"
        aria-disabled={pending}
        onClick={() => set(!reported)}
        className={pendingStyle}
      >
        {reported ? "Bildirimi geri al" : "Çözüm yanlış"}
      </Button>
      <ErrorText>{error}</ErrorText>
    </>
  );
}

function ErrorText({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="w-full text-sm text-ac2">
      {children}
    </p>
  );
}
