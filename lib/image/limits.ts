// Shared by the browser (prepare.ts) and the server (/api/analyze).
// Kept apart from prepare.ts so the server never pulls in the HEIC converter.

/** Upper limit for a prepared photo. The Storage bucket itself allows 5 MB. */
export const MAX_BYTES = 2 * 1024 * 1024;
