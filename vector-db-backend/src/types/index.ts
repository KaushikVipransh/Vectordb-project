export interface VectorItem {
  id: string;
  vector: number[];
  metadata?: Record<string, any>;
}

export interface SearchResult {
  id: string;
  score: number; // For distance or similarity metric output
  metadata?: Record<string, any>;
}

export interface QueryOptions {
  metric?: 'cosineSimilarity' | 'euclidean' | 'dot_product';
  filter?: Record<string, any>;
}