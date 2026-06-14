// src/algorithms/StrategyInterface.ts
import { VectorItem, SearchResult, QueryOptions } from '../types';

export interface VectorStorageStrategy {
  /**
   * Inserts a batch of vectors into the specific index structure.
   */
  insert(items: VectorItem[]): Promise<void>;

  /**
   * Searches for the Top-K nearest neighbors based on a query vector.
   */
  search(queryVector: number[], k: number, options?: QueryOptions): Promise<SearchResult[]>;

  /**
   * Clears the current memory index.
   */
  clear(): Promise<void>;
}