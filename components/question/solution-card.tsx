import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Solution } from "@/lib/ai/analysis";

export function SolutionCard({ solution }: { solution: Solution | null }) {
  return (
    <Card className="flex min-w-0 flex-col gap-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="flex items-center gap-2 font-heading text-[19px] font-semibold">
          <Sparkles aria-hidden size={20} className="text-ac" />
          Adım adım çözüm
        </h2>
        {solution && (
          <p className="text-sm text-mu">
            Doğru cevap: <b className="text-tx">{solution.answer}</b>
          </p>
        )}
      </div>

      {solution ? (
        <>
          <ol className="flex flex-col gap-3">
            {solution.steps.map((step, index) => (
              <li key={index} className="flex gap-3">
                <span
                  aria-hidden // the list already announces the number
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-sf2 text-[13px] font-bold text-ac"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 pt-0.5 leading-relaxed wrap-anywhere">
                  <p className="font-semibold">{step.title}</p>
                  <p className="whitespace-pre-line text-mu">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="rounded-control bg-sf2 px-4 py-3.5 text-sm leading-normal wrap-anywhere">
            <b className="text-ac2">Senin hatan muhtemelen:</b> {solution.likely_mistake}
          </p>
          <p className="border-t border-ln pt-3.5 text-sm text-mu">
            Çözüm yapay zekâ ile üretildi, hatalı olabilir.
          </p>
        </>
      ) : (
        <p className="text-mu">
          Bu sorunun çözümü yok. Kaydederken yapay zekâ çözüm üretememişti.
        </p>
      )}
    </Card>
  );
}
