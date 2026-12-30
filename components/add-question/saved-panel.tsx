import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/button";
import { Steps } from "./steps";

export function SavedPanel({ onAddAnother }: { onAddAnother: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <Steps current={3} />
      <div className="paper flex min-h-[320px] flex-col items-start justify-center gap-3 rounded-card border border-ln py-8 pr-6 pl-16">
        <CircleCheck aria-hidden size={36} className="text-ac" />
        <h2
          tabIndex={-1}
          // The form is gone: move focus here so screen readers read the result.
          ref={(heading) => heading?.focus()}
          className="font-heading text-xl font-semibold outline-none"
        >
          Soru deftere eklendi
        </h2>
        <p className="text-mu">İlk tekrarı yarın.</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button onClick={onAddAnother}>Yeni soru ekle</Button>
          <Link href="/" className={buttonClass("ghost")}>
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    </div>
  );
}
