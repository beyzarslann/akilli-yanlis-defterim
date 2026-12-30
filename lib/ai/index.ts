// Entry point for AI features. To switch providers, write another AiProvider
// and change the line below.
import type { CatalogSubject } from "@/lib/catalog";
import {
  buildInstructions,
  buildOutputSchema,
  parseOutput,
  type Analysis,
} from "./analysis";
import { askGemini } from "./gemini";
import type { AiProvider } from "./provider";

const askAi: AiProvider = askGemini;

export async function analyzeQuestion(
  jpeg: ArrayBuffer,
  catalog: CatalogSubject[],
): Promise<Analysis> {
  const text = await askAi({
    instructions: buildInstructions(catalog),
    imageBase64: Buffer.from(jpeg).toString("base64"),
    outputSchema: buildOutputSchema(catalog),
  });
  return parseOutput(text, catalog);
}
