import { Sparkles, TriangleAlert } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Solution } from "@/lib/ai/analysis";
import { ReportSolutionButton } from "./question-buttons";

type SolutionCardProps = {
  questionId: string;
  solution: Solution | null;
  reported: boolean; // the student said the solution is wrong
};

export function SolutionCard({ questionId, solution, reported }: SolutionCardProps) {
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
          {reported && (
            <p className="flex items-start gap-2.5 rounded-control border border-ac2 px-3.5 py-2.5 text-sm text-ac2">
              <TriangleAlert aria-hidden size={18} className="mt-px shrink-0" />
              Bu çözümü hatalı olarak bildirdin. Cevaba güvenme, öğretmenine ya da kitabına danış.
            </p>
          )}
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
          <div className="flex flex-wrap items-center gap-2.5 border-t border-ln pt-3.5">
            <p className="grow text-sm text-mu">Çözüm yapay zekâ ile üretildi, hatalı olabilir.</p>
            <ReportSolutionButton id={questionId} reported={reported} />
          </div>
        </>
      ) : (
        <p className="text-mu">
          Bu sorunun çözümü yok. Kaydederken yapay zekâ çözüm üretememişti.
        </p>
      )}
    </Card>
  );
}
