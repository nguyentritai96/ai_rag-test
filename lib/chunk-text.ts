/**
 * Splits a large text into overlapping chunks.
 *
 * @param text - The full text to split.
 * @param chunkSize - Maximum number of characters per chunk (default: 1000).
 * @param overlap - Number of overlapping characters between chunks (default: 200).
 * @returns An array of text chunks.
 */
export function chunkText(
  text: string,
  chunkSize = 1000,
  overlap = 200
): string[] {
  if (text.length <= chunkSize) {
    return [text];
  }

  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);

    // Try to break at a sentence boundary for cleaner chunks
    let chunkEnd = end;
    if (end < text.length) {
      const searchStart = Math.max(start, end - 200);
      const slice = text.slice(searchStart, end);
      const lastSentenceEnd = Math.max(
        slice.lastIndexOf(". "),
        slice.lastIndexOf("! "),
        slice.lastIndexOf("? "),
        slice.lastIndexOf("\n\n")
      );
      if (lastSentenceEnd !== -1) {
        chunkEnd = searchStart + lastSentenceEnd + 1;
      }
    }

    chunks.push(text.slice(start, chunkEnd).trim());

    // If we've reached the end of text, stop
    if (chunkEnd >= text.length) {
      break;
    }

    start = chunkEnd - overlap;

    // Safeguard against infinite loops
    if (start <= 0 || start >= text.length) {
      break;
    }
  }

  return chunks.filter((chunk) => chunk.length > 0);
}