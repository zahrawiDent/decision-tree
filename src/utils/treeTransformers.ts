import type { DecisionNode, DecisionTree } from '../data/decisionTreeTypes';
import type { HierarchicalNode } from '../types/hierarchicalTree';

/**
 * Transforms a decision tree into a hierarchical structure for visualization
 */
export function transformToHierarchicalTree(
  decisionTree: DecisionTree,
  rootNodeId: string,
  visited: Set<string> = new Set()
): HierarchicalNode | null {
  if (!rootNodeId || !decisionTree[rootNodeId] || visited.has(rootNodeId)) {
    return null;
  }

  visited.add(rootNodeId);
  const node = decisionTree[rootNodeId];

  const hierarchicalNode: HierarchicalNode = {
    ...node,
    expanded: true,
    children: [],
    depth: 0
  };

  // Add children for question nodes - create option nodes as intermediate nodes
  if (node.type === 'question' && node.options) {
    hierarchicalNode.children = node.options
      .map(option => {
        // Create an intermediate option node
        const optionNode: HierarchicalNode = {
          id: `${rootNodeId}-option-${option.id}`,
          type: 'question', // Treat options as question nodes for now
          specialty: node.specialty,
          title: option.label,
          question: option.description,
          evidenceLevel: undefined,
          expanded: true,
          children: [],
          optionLabel: option.label,
          optionDescription: option.description,
          depth: (hierarchicalNode.depth || 0) + 1,
          parentId: rootNodeId
        };

        // Get the actual child node
        const childNode = transformToHierarchicalTree(
          decisionTree,
          option.nextNodeId,
          new Set(visited) // Create new set to allow reuse in different branches
        );
        
        if (childNode) {
          childNode.parentId = optionNode.id;
          childNode.depth = (optionNode.depth || 0) + 1;
          optionNode.children = [childNode];
        }
        
        return optionNode;
      })
      .filter((child): child is HierarchicalNode => child !== null);
  }

  visited.delete(rootNodeId); // Allow node reuse in different branches
  return hierarchicalNode;
}

/**
 * Filters expanded nodes from the tree
 */
export function filterExpandedNodes(node: HierarchicalNode | null): HierarchicalNode | null {
  if (!node) return null;

  const filteredNode: HierarchicalNode = { ...node };
  
  if (node.children && node.children.length > 0 && node.expanded) {
    filteredNode.children = node.children
      .map(filterExpandedNodes)
      .filter((child): child is HierarchicalNode => child !== null);
  } else {
    filteredNode.children = [];
  }

  return filteredNode;
}

/**
 * Toggles the expansion state of a node in the tree
 */
export function toggleNodeExpansion(
  node: HierarchicalNode | null,
  nodeId: string
): HierarchicalNode | null {
  if (!node) return null;

  if (node.id === nodeId) {
    return { ...node, expanded: !node.expanded };
  }

  if (node.children && node.children.length > 0) {
    return {
      ...node,
      children: node.children.map(child => toggleNodeExpansion(child, nodeId))
    };
  }

  return node;
}

/**
 * Finds a node by ID in the hierarchical tree
 */
export function findNodeById(
  node: HierarchicalNode | null,
  nodeId: string
): HierarchicalNode | null {
  if (!node) return null;
  if (node.id === nodeId) return node;

  for (const child of node.children) {
    const found = findNodeById(child, nodeId);
    if (found) return found;
  }

  return null;
}

/**
 * Gets all nodes at a specific depth
 */
export function getNodesAtDepth(
  node: HierarchicalNode | null,
  targetDepth: number,
  currentDepth: number = 0
): HierarchicalNode[] {
  if (!node) return [];

  const nodes: HierarchicalNode[] = [];
  
  if (currentDepth === targetDepth) {
    nodes.push(node);
  } else if (currentDepth < targetDepth) {
    for (const child of node.children) {
      nodes.push(...getNodesAtDepth(child, targetDepth, currentDepth + 1));
    }
  }

  return nodes;
}

/**
 * Calculates the maximum depth of the tree
 */
export function getTreeDepth(node: HierarchicalNode | null): number {
  if (!node || !node.children || node.children.length === 0) {
    return 0;
  }

  return 1 + Math.max(...node.children.map(child => getTreeDepth(child)));
}

/**
 * Gets the path from root to a specific node
 */
export function getNodePath(
  root: HierarchicalNode | null,
  targetNodeId: string,
  currentPath: string[] = []
): string[] | null {
  if (!root) return null;

  const newPath = [...currentPath, root.id];

  if (root.id === targetNodeId) {
    return newPath;
  }

  for (const child of root.children) {
    const path = getNodePath(child, targetNodeId, newPath);
    if (path) return path;
  }

  return null;
}

/**
 * Counts the total number of nodes in the tree
 */
export function countNodes(node: HierarchicalNode | null): number {
  if (!node) return 0;

  return 1 + node.children.reduce((count, child) => count + countNodes(child), 0);
}

/**
 * Gets all leaf nodes (recommendation nodes) in the tree
 */
export function getLeafNodes(node: HierarchicalNode | null): HierarchicalNode[] {
  if (!node) return [];

  if (node.type === 'recommendation' || node.children.length === 0) {
    return [node];
  }

  const leafNodes: HierarchicalNode[] = [];
  for (const child of node.children) {
    leafNodes.push(...getLeafNodes(child));
  }

  return leafNodes;
}

/**
 * Validates that the tree structure is correct
 */
export function validateTreeStructure(node: HierarchicalNode | null): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!node) {
    errors.push('Tree is empty');
    return { isValid: false, errors };
  }

  // Check for cycles
  const visited = new Set<string>();
  const checkCycles = (currentNode: HierarchicalNode, path: string[] = []): void => {
    if (visited.has(currentNode.id)) {
      errors.push(`Cycle detected: ${path.join(' -> ')} -> ${currentNode.id}`);
      return;
    }

    visited.add(currentNode.id);
    const newPath = [...path, currentNode.id];

    for (const child of currentNode.children) {
      checkCycles(child, newPath);
    }

    visited.delete(currentNode.id);
  };

  checkCycles(node);

  // Check for orphaned nodes
  const allNodeIds = new Set<string>();
  const collectNodeIds = (currentNode: HierarchicalNode): void => {
    allNodeIds.add(currentNode.id);
    for (const child of currentNode.children) {
      collectNodeIds(child);
    }
  };

  collectNodeIds(node);

  // Check that all parent references are valid
  const checkParentReferences = (currentNode: HierarchicalNode): void => {
    for (const child of currentNode.children) {
      if (child.parentId && child.parentId !== currentNode.id) {
        errors.push(`Invalid parent reference: ${child.id} references ${child.parentId} but parent is ${currentNode.id}`);
      }
      checkParentReferences(child);
    }
  };

  checkParentReferences(node);

  return {
    isValid: errors.length === 0,
    errors
  };
}
