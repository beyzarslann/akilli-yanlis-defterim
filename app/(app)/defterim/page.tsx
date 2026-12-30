import { Suspense } from "react";
import { EmptyNotebook, NotebookHeader, NotebookView } from "@/components/notebook/notebook-view";
import { QuestionCards } from "@/components/notebook/question-cards";
import { getCatalog } from "@/lib/catalog";
import { buildNotebook, resolveSelection, type NotebookSelection } from "@/lib/notebook";
import { getNotebookRows, getTopicQuestions } from "@/lib/notebook-data";
import { turkeyToday } from "@/lib/review";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Defterim · Akıllı Yanlış Defterim" };

export default function NotebookPage({ searchParams }: PageProps<"/defterim">) {
  return (
    <div className="flex flex-col gap-[22px]">
      <Suspense
        fallback={
          <>
            <NotebookHeader summary={null} />
            <p className="text-mu">Yükleniyor…</p>
          </>
        }
      >
        <NotebookLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// Reads the session cookie and the URL, so it must render inside <Suspense>.
async function NotebookLoader({ searchParams }: Pick<PageProps<"/defterim">, "searchParams">) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null; // proxy.ts already redirects signed-out users

  const today = turkeyToday();
  const notebook = await loadNotebook(supabase, auth.claims.sub, today).catch((error: unknown) => {
    console.error("defterim: could not be read", error);
    return null;
  });
  if (!notebook) {
    return (
      <>
        <NotebookHeader summary={null} />
        <LoadError>Defterin yüklenemedi. Sayfayı yenileyip tekrar dene.</LoadError>
      </>
    );
  }

  const selection = resolveSelection(notebook, params);
  if (!selection) return <EmptyNotebook />;

  return (
    <NotebookView notebook={notebook} selection={selection}>
      {/* The subjects and topics do not wait for the photos' links. */}
      <Suspense fallback={<p className="text-mu">Sorular yükleniyor…</p>}>
        <CardsLoader selection={selection} today={today} />
      </Suspense>
    </NotebookView>
  );
}

type Client = Awaited<ReturnType<typeof createClient>>;

async function loadNotebook(supabase: Client, userId: string, today: string) {
  const [profile, rows] = await Promise.all([
    supabase.from("profiles").select("exam_id").eq("id", userId).single(),
    getNotebookRows(supabase),
  ]);
  if (profile.error) throw profile.error;
  return buildNotebook(await getCatalog(profile.data.exam_id), rows, today);
}

async function CardsLoader({ selection, today }: { selection: NotebookSelection; today: string }) {
  const { topic, status } = selection;
  const cards = await getTopicQuestions(await createClient(), topic.id, status).catch(
    (error: unknown) => {
      console.error("defterim: questions could not be read", error);
      return null;
    },
  );
  if (!cards) return <LoadError>Sorular yüklenemedi. Sayfayı yenileyip tekrar dene.</LoadError>;
  return <QuestionCards cards={cards} status={status} today={today} />;
}

function LoadError({ children }: { children: string }) {
  return (
    <p role="alert" className="text-ac2">
      {children}
    </p>
  );
}
