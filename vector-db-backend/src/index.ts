// src/index.ts
import express from 'express';
import cors from 'cors';
import { TextChunker } from './utils/chunker';
import { EmbeddingService } from './services/embedding';
import { BruteForceStrategy } from './algorithms/BruteForce';
import { VectorItem } from './types';

const app = express();
app.use(cors());
app.use(express.json());

const embeddingService = new EmbeddingService('nomic-embed-text');
const vectorStore = new BruteForceStrategy();

// Global in-memory storage to keep raw text chunks accessible for metadata viewing
let ingestedDocuments: { filename: string; totalChunks: number }[] = [];

/**
 * Endpoint 1: Ingest Raw Text Documents
 */
app.post('/api/ingest', async (req, res) => {
  try {
    const { text, filename } = req.body;
    if (!text) return res.status(400).json({ error: 'Text content is required' });

    const sourceName = filename || 'uploaded-doc.txt';
    const textChunks = TextChunker.chunkText(rawTextProcessor(text), 200, 50);
    const vectorItems: VectorItem[] = [];

    for (let i = 0; i < textChunks.length; i++) {
      const chunkText = textChunks[i];
      const vector = await embeddingService.getEmbedding(chunkText);
      
      vectorItems.push({
        id: `${sourceName}-chunk-${i}-${Date.now()}`,
        vector: vector,
        metadata: { text: chunkText, source: sourceName },
      });
    }

    await vectorStore.insert(vectorItems);
    ingestedDocuments.push({ filename: sourceName, totalChunks: textChunks.length });

    return res.json({ success: true, chunksCount: textChunks.length });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

/**
 * Endpoint 2: Search Index & Ground LLM Generation Loop
 */
app.post('/api/query', async (req, res) => {
  try {
    const { query, metric = 'cosineSimilarity' } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    // 1. Vectorize User Question
    const queryVector = await embeddingService.getEmbedding(query);
    
    // 2. Fetch closest 2 nodes from your brute-force engine
    const matches = await vectorStore.search(queryVector, 2, { metric });
    if (matches.length === 0) {
      return res.json({ answer: 'No document context found. Please ingest a document first.', sources: [] });
    }

    // 3. Build Grounded Context Prompt Architecture
    const contextText = matches.map(res => res.metadata?.text).join('\n\n');
    const groundedPrompt = `
      You are an assistant answering questions strictly using the provided context information.
      If the context doesn't contain the answer, say "I cannot find the answer in the provided files."
      
      CONTEXT:
      ${contextText}
      
      USER QUESTION:
      ${query}
      
      ANSWER:
    `;

    // 4. Ping local Ollama Generation API
    const ollamaResponse = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2:1b',
        prompt: groundedPrompt,
        stream: false,
      }),
    });

    const data = await ollamaResponse.json() as { response: string };
    
    return res.json({
      answer: data.response.trim(),
      sources: matches.map(m => ({
        id: m.id,
        score: m.score,
        text: m.metadata?.text
      }))
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

function rawTextProcessor(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

app.listen(4000, () => {
  console.log('🚀 VectorDB Engine API serving on http://localhost:4000');
});