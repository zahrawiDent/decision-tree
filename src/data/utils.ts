import { decisionNodes } from "./decisionNodes";
import type { DecisionNode } from "./decisionTreeTypes";

// Helper function to get node by ID
export const getNodeById = (nodeId: string): DecisionNode | undefined => {
  return decisionNodes[nodeId];
};

// Graph types for D3 visualization
export interface GraphNode {
  id: string;
  title: string;
  type: string;
  specialty: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// Convert decision tree to graph format for D3
export const convertToGraph = (tree: Record<string, DecisionNode>): Graph => {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Convert nodes
  Object.values(tree).forEach(node => {
    nodes.push({
      id: node.id,
      title: node.title,
      type: node.type,
      specialty: node.specialty
    });

    // Convert edges for question nodes
    if (node.type === 'question') {
      node.options.forEach(option => {
        edges.push({
          from: node.id,
          to: option.nextNodeId,
          label: option.label
        });
      });
    }
  });

  return { nodes, edges };
};
