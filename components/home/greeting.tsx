import { createClient } from "@/lib/supabase/server";

// Pure view, also the Suspense fallback while the profile loads.
export function GreetingView({ name, exam }: { name: string | null; exam: string | null }) {
  return (
    <div>
      {/* Keeps its height while loading so the header does not jump. */}
      <p className="min-h-5 text-sm text-mu">{exam}</p>
      <h1 className="font-heading text-[34px] leading-tight font-bold tracking-tight">
        {name ? `Merhaba, ${name}` : "Merhaba"}
      </h1>
    </div>
  );
}

// Reads the session cookie, so it must render inside <Suspense>.
export async function Greeting() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return <GreetingView name={null} exam={null} />;

  // RLS only returns the user's own row; the filter just makes it explicit.
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, exams(name)")
    .eq("id", auth.claims.sub)
    .maybeSingle();

  return <GreetingView name={profile?.display_name ?? null} exam={profile?.exams?.name ?? null} />;
}
