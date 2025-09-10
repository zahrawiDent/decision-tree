// Base node shared by all
interface BaseNode {
  id: string;
  specialty: string;   // endodontics | periodontics | surgery | ...
  title: string;
  type: "question" | "recommendation";
  evidenceLevel?: string;
}

// Question node with branching options
interface QuestionNode extends BaseNode {
  type: "question";
  question: string;
  options: {
    id: string;
    label: string;
    description?: string;
    nextNodeId: string;
  }[];
}

// Recommendation node with treatment protocol
interface RecommendationNode extends BaseNode {
  type: "recommendation";
  recommendation: {
    name: string;
    description: string;
    procedure: string[];
    contraindications?: string[];
    alternatives?: string[];
    followUp?: string;
    evidenceLevel: string;
    references: string[];
  };
}

// Union type for all nodes
type DecisionNode = QuestionNode | RecommendationNode;

// Full tree: dictionary keyed by node ID
type DecisionTree = Record<string, DecisionNode>;

export type { DecisionNode, DecisionTree, QuestionNode, RecommendationNode };
