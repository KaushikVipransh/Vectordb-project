export class TextChunker {
  /**
   * Slices a raw document string into arrays of smaller text chunks
   * @param text The raw input text
   * @param chunkSize Maximum length of characters per block
   * @param overlap Number of characters to overlap between adjacent blocks
   */
  public static chunkText(text: string, chunkSize: number = 200, overlap: number = 50): string[] {
    const chunks: string[] = [];
    let cleanText = text.replace(/\s+/g, ' ').trim();
    let currentPointer = 0;

    if (cleanText.length <= chunkSize) {
      return [cleanText];
    }

    while (currentPointer < cleanText.length) {
      const endPointer = Math.min(currentPointer + chunkSize, cleanText.length);
      const chunk = cleanText.slice(currentPointer, endPointer);
      chunks.push(chunk);
      
      // Move pointer forward while subtracting overlap to preserve linguistic context
      currentPointer += chunkSize - overlap;
    }

    return chunks;
  }
}