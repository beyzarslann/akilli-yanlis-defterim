// Browser side of POST /api/analyze: sends the photo, names what went wrong.
import type { AiErrorCode, Analysis } from "../ai/analysis";

export type AnalyzeErrorCode =
  | AiErrorCode
  | "unauthorized"
  | "image_too_large"
  | "not_jpeg"
  | "server_error"
  | "network";

export type AnalyzeResult =
  | { ok: true; result: Analysis }
  | { ok: false; code: AnalyzeErrorCode };

/** Never throws, except when `signal` aborts the request. */
export async function requestAnalysis(photo: Blob, signal: AbortSignal): Promise<AnalyzeResult> {
  try {
    const response = await fetch("/api/analyze", { method: "POST", body: photo, signal });
    // Our own route already validated the AI output with Zod.
    if (response.ok) return { ok: true, result: await response.json() };

    // A crash or timeout at the host can answer with HTML instead of JSON.
    const body = await response.json().catch(() => null);
    const code = body?.error;
    return { ok: false, code: code in ANALYZE_ERRORS ? code : "server_error" };
  } catch (error) {
    if (signal.aborted) throw error;
    return { ok: false, code: "network" };
  }
}

const MANUAL = "Dersi ve konuyu elle seçerek devam edebilirsin.";

export const ANALYZE_ERRORS: Record<AnalyzeErrorCode, { message: string; canRetry: boolean }> = {
  no_question: {
    message: `Bu fotoğrafta okunabilir bir soru bulamadım. Daha net bir fotoğraf seç. Soru okunuyorsa: ${MANUAL}`,
    canRetry: false,
  },
  rate_limited: {
    message: `Yapay zekâ şu an çok yoğun. Biraz sonra tekrar dene. ${MANUAL}`,
    canRetry: true,
  },
  unavailable: { message: `Yapay zekâya şu an ulaşılamıyor. ${MANUAL}`, canRetry: true },
  invalid_output: { message: `Yapay zekâ bu soruyu çözemedi. ${MANUAL}`, canRetry: true },
  misconfigured: { message: `Yapay zekâ şu an kullanılamıyor. ${MANUAL}`, canRetry: false },
  server_error: { message: `Soru incelenirken bir hata oluştu. ${MANUAL}`, canRetry: true },
  network: { message: "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.", canRetry: true },
  unauthorized: { message: "Oturumun sona ermiş. Tekrar giriş yapman gerekiyor.", canRetry: false },
  image_too_large: { message: `Fotoğraf incelenemeyecek kadar büyük. ${MANUAL}`, canRetry: false },
  not_jpeg: { message: `Fotoğraf okunamadı. Başka bir fotoğraf seç. ${MANUAL}`, canRetry: false },
};
