import { VectorSearchStrategy } from './StrategyInterface';
import { VectorNode, SearchResult } from '../types';

// A private class to hold the tree structure
class TreeNode {
  constructor(
    public data: VectorNode,
    public left: TreeNode | null = null,
    public right: TreeNode | null = null
  ) {}
}

export class KDTreeEngine implements VectorSearchStrategy {
  public name = 'KD-Tree Space Partitioning';
  private root: TreeNode | null = null;

  // Utility to calculate Euclidean distance
  private calculateEuclideanDistance(vecA: number[], vecB: number[]): number {
    let sum = 0;
    for (let i = 0; i < vecA.length; i++) {
      const delta = vecA[i] - vecB[i];
      sum += delta * delta;
    }
    return Math.sqrt(sum);
  }

  // 1. Insert nodes by alternating the dimension axis
  public insert(node: VectorNode): void {
    this.root = this.insertRecursive(this.root, node, 0);
  }

  private insertRecursive(current: TreeNode | null, node: VectorNode, depth: number): TreeNode {
    if (current === null) {
      return new TreeNode(node);
    }

    const k = node.coordinates.length; // Number of dimensions
    const axis = depth % k; // Alternate between X, Y, Z, etc.

    if (node.coordinates[axis] < current.data.coordinates[axis]) {
      current.left = this.insertRecursive(current.left, node, depth + 1);
    } else {
      current.right = this.insertRecursive(current.right, node, depth + 1);
    }

    return current;
  }

  // 2. Search by pruning branches that are too far away
  public search(queryVector: number[], k: number): SearchResult[] {
    let bestCandidates: SearchResult[] = [];

    const updateCandidates = (node: VectorNode, distance: number) => {
      bestCandidates.push({ node, distance });
      bestCandidates.sort((a, b) => a.distance - b.distance);
      if (bestCandidates.length > k) {
        bestCandidates.pop(); // Keep only top K items
      }
    };

    const searchRecursive = (current: TreeNode | null, depth: number) => {
      if (current === null) return;

      const dimensions = queryVector.length;
      const axis = depth % dimensions;

      // Check current node distance
      const distance = this.calculateEuclideanDistance(queryVector, current.data.coordinates);
      updateCandidates(current.data, distance);

      // Determine which side of the splitting plane the query falls on
      const isLeft = queryVector[axis] < current.data.coordinates[axis];
      const primaryBranch = isLeft ? current.left : current.right;
      const secondaryBranch = isLeft ? current.right : current.left;

      // 1. Traverse the primary branch (the side the query is on)
      searchRecursive(primaryBranch, depth + 1);

      // 2. ONLY search the other branch if the geometric boundary overlaps our best distance
      const distanceToAxisPlane = Math.abs(queryVector[axis] - current.data.coordinates[axis]);
      const worstBestDistance = bestCandidates.length === k ? bestCandidates[bestCandidates.length - 1].distance : Infinity;

      if (distanceToAxisPlane < worstBestDistance) {
        searchRecursive(secondaryBranch, depth + 1); // Cross the boundary
      }
    };

    searchRecursive(this.root, 0);
    return bestCandidates;
  }
}