export class EmbeddingService {
  private baseUrl: string;
  private model: string;

  constructor(model: string = 'nomic-embed-text', baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
    this.model = model;
  }

  /**
   * Generates a vector embedding for a single string chunk using local Ollama
   */
  public async getEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          prompt: text,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = (await response.json()) as { embedding: number[] };
      return data.embedding;
    } catch (error) {
      console.error(`Failed to generate embedding for text: "${text.slice(0, 20)}..."`);
      throw error;
    }
  }

  /**
   * Generates embeddings for an entire array of text chunks sequentially or in batches
   */
  public async getEmbeddingsBatch(chunks: string[]): Promise<number[][]> {
    const embeddings: number[][] = [];
    for (const chunk of chunks) {
      const vector = await this.getEmbedding(chunk);
      embeddings.push(vector);
    }
    return embeddings;
  }
}