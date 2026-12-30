// The only thing a provider has to do: image + instructions in, JSON text out.
// Failures are thrown as AiError.
export type AiRequest = {
  instructions: string;
  imageBase64: string; // JPEG
  outputSchema: object; // JSON Schema
};

export type AiProvider = (request: AiRequest) => Promise<string>;
