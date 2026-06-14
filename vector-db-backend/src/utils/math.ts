// src/utils/math.ts

export class VectorMath {
  /**
   * Dot Product: \sum_{i=1}^{n} u_i v_i
   * Measures the alignment of two vectors.
   */
  public static dotProduct(u: number[], v: number[]): number {
    if (u.length !== v.length) {
      throw new Error(`Vector dimensions must match. Received shapes: ${u.length} and ${v.length}`);
    }

    let dot = 0;
    for (let i = 0; i < u.length; i++) {
      dot += u[i] * v[i];
    }
    return dot;
  }

  /**
   * Euclidean Distance (L_2): \sqrt{\sum_{i=1}^{n} (u_i - v_i)^2}
   * Measures straight-line distance; lower score means closer match.
   */
  public static euclidean(u: number[], v: number[]): number {
    if (u.length !== v.length) {
      throw new Error(`Vector dimensions must match. Received shapes: ${u.length} and ${v.length}`);
    }

    let sum = 0;
    for (let i = 0; i < u.length; i++) {
      const diff = u[i] - v[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  /**
   * Cosine Similarity: \frac{\sum_{i=1}^{n} u_i v_i}{\sqrt{\sum_{i=1}^{n} u_i^2} \sqrt{\sum_{i=1}^{n} v_i^2}}
   * Measures the angular similarity, ignoring magnitude differences. Higher is better (up to 1.0).
   */
  public static cosineSimilarity(u: number[], v: number[]): number {
    const dot = this.dotProduct(u, v);
    
    let normUSquared = 0;
    let normVSquared = 0;

    for (let i = 0; i < u.length; i++) {
      normUSquared += u[i] * u[i];
      normVSquared += v[i] * v[i];
    }

    if (normUSquared === 0 || normVSquared === 0) {
      return 0; // Prevent division by zero if an empty or all-zero vector passes through
    }

    return dot / (Math.sqrt(normUSquared) * Math.sqrt(normVSquared));
  }
}