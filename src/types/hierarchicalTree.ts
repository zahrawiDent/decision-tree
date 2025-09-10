// Types for hierarchical tree visualization

// Extended node for hierarchical visualization
export interface HierarchicalNode {
  id: string;
  type: 'question' | 'recommendation';
  specialty: string;
  title: string;
  question?: string;
  recommendation?: {
    name: string;
    description: string;
    procedure: string[];
    contraindications?: string[];
    alternatives?: string[];
    followUp?: string;
    evidenceLevel: string;
    references: string[];
  };
  evidenceLevel?: string;
  expanded: boolean;
  children: HierarchicalNode[];
  optionLabel?: string;
  optionDescription?: string;
  depth?: number;
  parentId?: string;
}

// Tree layout configuration
export interface TreeLayoutConfig {
  width: number;
  height: number;
  nodeSpacing: {
    horizontal: number;
    vertical: number;
  };
  nodeSize: {
    width: number;
    height: number;
  };
}

// Node visual properties
export interface NodeVisualProps {
  type: 'question' | 'recommendation';
  specialty: string;
  isSelected: boolean;
  isHovered: boolean;
  isExpanded: boolean;
  hasChildren: boolean;
}

// Tree interaction events
export interface TreeInteractionEvents {
  onNodeClick: (node: HierarchicalNode) => void;
  onNodeToggle: (nodeId: string) => void;
  onNodeHover: (node: HierarchicalNode | null) => void;
  onSpecialtyChange: (specialty: string) => void;
}

// Tree state
export interface TreeState {
  selectedNode: HierarchicalNode | null;
  hoveredNode: HierarchicalNode | null;
  expandedNodes: Set<string>;
  specialty: string;
  zoom: number;
  pan: { x: number; y: number };
}

// Specialty configuration
export interface SpecialtyConfig {
  id: string;
  name: string;
  color: string;
  rootNodeId: string;
  description: string;
}

// Evidence level configuration
export interface EvidenceLevelConfig {
  level: string;
  label: string;
  color: string;
  description: string;
}

export const SPECIALTY_CONFIGS: SpecialtyConfig[] = [
  {
    id: 'endodontics',
    name: 'Endodontics',
    color: '#ef4444',
    rootNodeId: 'endo-initial',
    description: 'Root canal and pulp therapy treatments'
  },
  {
    id: 'periodontics',
    name: 'Periodontics',
    color: '#f59e0b',
    rootNodeId: 'perio-initial',
    description: 'Gum disease and periodontal treatments'
  },
  {
    id: 'oral-surgery',
    name: 'Oral Surgery',
    color: '#8b5cf6',
    rootNodeId: 'surgery-initial',
    description: 'Surgical extractions and procedures'
  }
];

export const EVIDENCE_LEVELS: EvidenceLevelConfig[] = [
  {
    level: 'A',
    label: 'Strong Evidence',
    color: '#10b981',
    description: 'High-quality evidence from multiple studies'
  },
  {
    level: 'B',
    label: 'Moderate Evidence',
    color: '#f59e0b',
    description: 'Moderate-quality evidence from limited studies'
  },
  {
    level: 'C',
    label: 'Limited Evidence',
    color: '#ef4444',
    description: 'Limited evidence or expert opinion'
  }
];

export const DEFAULT_LAYOUT_CONFIG: TreeLayoutConfig = {
  width: 1200,
  height: 800,
  nodeSpacing: {
    horizontal: 200,
    vertical: 120
  },
  nodeSize: {
    width: 160,
    height: 60
  }
};
