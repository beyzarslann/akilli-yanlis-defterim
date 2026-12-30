import { Suspense } from "react";
import { AddQuestion } from "@/components/add-question/add-question";
import { getCatalog } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Soru ekle · Akıllı Yanlış Defterim" };

export default function AddQuestionPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-heading text-[32px] leading-tight font-bold tracking-tight">
          Yanlış soru ekle
        </h1>
        <p className="mt-1.5 text-mu">Fotoğrafını yükle, gerisini birlikte halledelim.</p>
      </header>
      <Suspense fallback={<p className="text-mu">Yükleniyor…</p>}>
        <AddQuestionLoader />
      </Suspense>
    </div>
  );
}

// Reads the session cookie, so it must render inside <Suspense>.
async function AddQuestionLoader() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null; // proxy.ts already redirects signed-out users

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("exam_id")
    .eq("id", auth.claims.sub)
    .maybeSingle();
  if (error || !profile) {
    console.error("soru-ekle: profile not found", error);
    return (
      <p role="alert" className="text-ac2">
        Profilin yüklenemedi. Sayfayı yenileyip tekrar dene.
      </p>
    );
  }

  // Next keeps this page's state while the user is elsewhere. The key drops
  // the draft if someone else signs in on the same device.
  const userId = auth.claims.sub;
  return <AddQuestion key={userId} userId={userId} catalog={await getCatalog(profile.exam_id)} />;
}
