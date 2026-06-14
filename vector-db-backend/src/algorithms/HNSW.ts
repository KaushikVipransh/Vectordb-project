import { VectorSearchStrategy } from './StrategyInterface';
import { VectorNode, SearchResult } from '../types';

// A Node in our Graph
class GraphNode {
  constructor(
    public data: VectorNode,
    public neighbors: GraphNode[] = []
  ) {}
}

export class HNSWEngine implements VectorSearchStrategy {
  public name = 'HNSW (Graph-Based Navigable Small World)';
  
  private entryPoint: GraphNode | null = null;
  private allNodes: GraphNode[] = [];
  
  // Max connections per node
  private readonly MAX_NEIGHBORS = 3; 

  private calculateEuclideanDistance(vecA: number[], vecB: number[]): number {
    let sum = 0;
    for (let i = 0; i < vecA.length; i++) {
      sum += Math.pow(vecA[i] - vecB[i], 2);
    }
    return Math.sqrt(sum);
  }

  // 1. Insert and wire up the graph connections
  public insert(node: VectorNode): void {
    const newNode = new GraphNode(node);
    this.allNodes.push(newNode);

    if (!this.entryPoint) {
      this.entryPoint = newNode;
      return;
    }

    // Find the closest existing nodes in the graph to connect to
    const candidates = this.greedySearch(node.coordinates, this.MAX_NEIGHBORS);
    
    // Create bidirectional links (friend connections)
    for (const candidate of candidates) {
      newNode.neighbors.push(candidate.node);
      candidate.node.neighbors.push(newNode); // Link back
    }
  }

  // 2. The core "Hopping" mechanism
  private greedySearch(queryVector: number[], k: number): { node: GraphNode, distance: number }[] {
    if (!this.entryPoint) return [];

    let current = this.entryPoint;
    let currentDist = this.calculateEuclideanDistance(queryVector, current.data.coordinates);
    
    let visited = new Set<GraphNode>();
    visited.add(current);

    let foundCloser = true;

    // Hop through the graph until we hit a local minimum
    while (foundCloser) {
      foundCloser = false;

      for (const neighbor of current.neighbors) {
        if (visited.has(neighbor)) continue;
        visited.add(neighbor);

        const dist = this.calculateEuclideanDistance(queryVector, neighbor.data.coordinates);
        
        // If the neighbor is closer to our target, jump to it!
        if (dist < currentDist) {
          current = neighbor;
          currentDist = dist;
          foundCloser = true;
        }
      }
    }

    // For simplicity in returning top K, we return the local neighborhood of where we stopped
    const results = [current, ...current.neighbors].map(n => ({
      node: n,
      distance: this.calculateEuclideanDistance(queryVector, n.data.coordinates)
    }));

    // Sort and return top K
    return results
      .sort((a, b) => a.distance - b.distance)
      .slice(0, k);
  }

  // 3. Fulfill the Strategy Interface
  public search(queryVector: number[], k: number): SearchResult[] {
    const graphResults = this.greedySearch(queryVector, k);
    return graphResults.map(res => ({
      node: res.node.data,
      distance: res.distance
    }));
  }
}