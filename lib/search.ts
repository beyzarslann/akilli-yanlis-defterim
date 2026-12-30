// Search that forgives Turkish letters and upper/lower case:
// "turev" finds "Türev", "INTEGRAL" finds "İntegral".

/** The same text without case, accents and Turkish dots. Only for comparing. */
function fold(text: string): string {
  return (
    text
      .toLowerCase() // I → i, İ → i + a separate dot
      .replaceAll("ı", "i") // a letter of its own, so NFD cannot split it
      // NFD splits letters from their marks (ü → u + ¨). Then drop the marks,
      // also the dot that İ left behind.
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
  );
}

/** True if `text` contains every word of `query`, in any order. */
export function matchesSearch(text: string, query: string): boolean {
  const folded = fold(text);
  return fold(query)
    .split(/\s+/)
    .every((word) => folded.includes(word));
}
