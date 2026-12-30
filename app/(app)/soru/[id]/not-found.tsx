import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function QuestionNotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="font-heading text-[30px] leading-tight font-bold tracking-tight">
        Soru bulunamadı
      </h1>
      <p className="text-mu">Bu soru silinmiş olabilir ya da adres yanlış.</p>
      <Link href="/defterim" className={buttonClass("primary", "mt-2")}>
        Defterime dön
      </Link>
    </div>
  );
}
