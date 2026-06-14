// src/algorithms/BruteForce.ts

import { VectorStorageStrategy } from './StrategyInterface';
import { VectorItem, SearchResult, QueryOptions } from '../types';
import { VectorMath } from '../utils/math';

export class BruteForceStrategy implements VectorStorageStrategy {
  private index: VectorItem[] = [];

  /**
   * Inserts a batch of vector items into the in-memory array.
   */
  public async insert(items: VectorItem[]): Promise<void> {
    this.index.push(...items);
  }

  /**
   * Iterates through all stored vectors, computes their distances, 
   * and returns the top K most similar items.
   */
  public async search(queryVector: number[], k: number, options?: QueryOptions): Promise<SearchResult[]> {
    const metric = options?.metric || 'cosineSimilarity';
    const results: SearchResult[] = [];

    for (const item of this.index) {
      let score = 0;

      // Select the correct math function based on the requested metric
      if (metric === 'euclidean') {
        score = VectorMath.euclidean(queryVector, item.vector);
      } else if (metric === 'dot_product') {
        score = VectorMath.dotProduct(queryVector, item.vector);
      } else {
        // Default to Cosine Similarity
        score = VectorMath.cosineSimilarity(queryVector, item.vector);
      }

      results.push({
        id: item.id,
        score: score,
        metadata: item.metadata
      });
    }

    // Sort based on the metric rules
    if (metric === 'euclidean') {
      // For L2 distance, smaller distance means higher similarity
      results.sort((a, b) => a.score - b.score);
    } else {
      // For Cosine and Dot Product, higher score means higher similarity
      results.sort((a, b) => b.score - a.score);
    }

    // Return only the top K requested records
    return results.slice(0, k);
  }

  /**
   * Clears the in-memory vector registry.
   */
  public async clear(): Promise<void> {
    this.index = [];
  }
}