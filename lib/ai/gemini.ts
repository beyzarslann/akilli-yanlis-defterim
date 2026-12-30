import "server-only";
import { GoogleGenAI } from "@google/genai";
import { AiError } from "./analysis";
import type { AiProvider } from "./provider";

// Override with GEMINI_MODEL in .env.local to compare models.
// Bigger free models (gemini-helium, gemini-3.8-flash) were measured on
// 2026-12-30: often 50+ seconds or "high demand" errors on the free tier.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// Solving needs careful reasoning; this model's own default is "minimal".
const THINKING_LEVEL = "high";

const TIMEOUT_MS = 50_000;

export const askGemini: AiProvider = async ({
  instructions,
  imageBase64,
  outputSchema,
}) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AiError("misconfigured", "GEMINI_API_KEY is missing");

  const ai = new GoogleGenAI({ apiKey });

  let interaction;
  try {
    interaction = await ai.interactions.create(
      {
        model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
        store: false, // do not keep students' photos in the interaction history
        system_instruction: instructions,
        input: [
          { type: "image", mime_type: "image/jpeg", data: imageBase64 },
          { type: "text", text: "Bu soruyu çöz ve konusunu belirle." },
        ],
        generation_config: { thinking_level: THINKING_LEVEL },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: outputSchema,
        },
      },
      {
        timeout_ms: TIMEOUT_MS,
        // The default also retries 429, which only burns more of the quota.
        retries: { strategy: "attempt-count-backoff", maxRetries: 1 },
        retry_codes: ["500", "502", "503"],
      },
    );
  } catch (error) {
    throw new AiError(errorCode(error), error);
  }

  if (interaction.status !== "completed" || !interaction.output_text) {
    throw new AiError("invalid_output", `status: ${interaction.status}`);
  }
  return interaction.output_text;
};

function errorCode(error: unknown) {
  // The SDK does not export this error class, so read the status directly.
  const status = (error as { status?: unknown } | null)?.status;
  if (status === 429) return "rate_limited";
  if (typeof status === "number" && status >= 400 && status < 500 && status !== 408) {
    return "misconfigured";
  }
  return "unavailable"; // 5xx, timeout, no connection
}
