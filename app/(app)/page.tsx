import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Greeting, GreetingView } from "@/components/home/greeting";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Home page skeleton. Real stats arrive with the analysis feature.
const stats = ["Toplam soru", "Bugün tekrar", "Öğrenilen"];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        {/* The rest of the page is prerendered; only the greeting waits for the user. */}
        <Suspense fallback={<GreetingView name={null} exam={null} />}>
          <Greeting />
        </Suspense>
        <Link href="/soru-ekle" className={buttonClass("primary", "min-h-[46px]")}>
          <Plus aria-hidden size={18} />
          Yanlış soru ekle
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Özet">
        {stats.map((label) => (
          <Card key={label}>
            <p className="text-sm text-mu">{label}</p>
            <p className="font-heading text-4xl font-bold">–</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
