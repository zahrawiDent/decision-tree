export interface Option {
  text: string;
  nextId: string;
}

export interface Outcome {
  title: string;
  description: string;
  treatments: string[];
  references?: string[];
}

export interface Node {
  id: string;
  type: 'question' | 'outcome';
  question?: string;
  options?: Option[];
  outcome?: Outcome;
}

export type DecisionTree = Record<string, Node>;

export interface TreeNode {
  id: string;
  name: string;
  type: 'question' | 'outcome';
  question?: string;
  outcome?: Outcome;
  children?: TreeNode[];
  _children?: TreeNode[]; // For collapsed nodes
}