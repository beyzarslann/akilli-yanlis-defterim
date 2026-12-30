// POST /api/analyze
// Body: the prepared JPEG itself (fetch(url, { method: "POST", body: blob })).
// 200: Analysis. Otherwise: { error: code }.
import { analyzeQuestion } from "@/lib/ai";
import { AiError, type AiErrorCode } from "@/lib/ai/analysis";
import { getCatalog } from "@/lib/catalog";
import { MAX_BYTES } from "@/lib/image/limits";
import { createClient } from "@/lib/supabase/server";

// Seconds. Leaves room for the AI timeout (50 s) plus one retry.
export const maxDuration = 120;

const AI_ERROR_STATUS: Record<AiErrorCode, number> = {
  no_question: 422,
  rate_limited: 429,
  invalid_output: 502,
  unavailable: 503,
  misconfigured: 500,
};

export async function POST(request: Request) {
  // 1) Only signed-in users: every call uses up the AI quota.
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return fail("unauthorized", 401);

  // 2) Cheap checks before anything reaches the AI.
  if (Number(request.headers.get("content-length")) > MAX_BYTES) {
    return fail("image_too_large", 413);
  }
  const image = await request.arrayBuffer();
  if (image.byteLength > MAX_BYTES) return fail("image_too_large", 413);
  if (!isJpeg(image)) return fail("not_jpeg", 415);

  // 3) The topic list depends on the exam the user is preparing for.
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("exam_id")
    .eq("id", auth.claims.sub)
    .maybeSingle();
  if (error || !profile) {
    console.error("analyze: profile not found", error);
    return fail("server_error", 500);
  }

  try {
    const catalog = await getCatalog(profile.exam_id);
    return Response.json(await analyzeQuestion(image, catalog));
  } catch (error) {
    if (!(error instanceof AiError)) {
      console.error("analyze: unexpected error", error);
      return fail("server_error", 500);
    }
    // Details stay in the server log; the browser only gets the code.
    if (error.code !== "no_question") {
      console.error(`analyze: ${error.code}`, error.cause);
    }
    return fail(error.code, AI_ERROR_STATUS[error.code]);
  }
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

/** JPEG files start with FF D8 FF. The Content-Type header can lie. */
function isJpeg(buffer: ArrayBuffer): boolean {
  const [a, b, c] = new Uint8Array(buffer.slice(0, 3));
  return a === 0xff && b === 0xd8 && c === 0xff;
}
