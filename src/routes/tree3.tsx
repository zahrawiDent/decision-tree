import { createFileRoute } from '@tanstack/solid-router';
import { createSignal, createMemo, For, Show, createEffect } from 'solid-js';
import * as d3 from 'd3';
import { decisionNodes } from '../data/decisionNodes';

export const Route = createFileRoute('/tree3')({
  component: RouteComponent,
});

function RouteComponent() {
  return <DentalDecisionTree />;
}

// --- TYPE DEFINITIONS ---

interface HierarchicalNode {
  id: string;
  title: string;
  type: 'question' | 'recommendation';
  specialty?: string;
  question?: string;
  recommendation?: any;
  evidenceLevel?: string;
  expanded: boolean;
  children: HierarchicalNode[];
  optionLabel?: string;
  optionDescription?: string;
}

// --- DATA TRANSFORMATION ---

const buildHierarchicalTree = (startNodeId: string): HierarchicalNode | null => {
  const visited = new Set<string>();

  const buildNode = (nodeId: string): HierarchicalNode | null => {
    if (!nodeId || !decisionNodes[nodeId]) {
      return null;
    }
    if (visited.has(nodeId)) {
      return null; // Cycle detection
    }

    visited.add(nodeId);
    const node = decisionNodes[nodeId] as any;

    const treeNode: HierarchicalNode = {
      id: node.id,
      title: node.title,
      type: node.type,
      specialty: node.specialty,
      question: node.question,
      recommendation: node.recommendation,
      evidenceLevel: node.evidenceLevel,
      expanded: true,
      children: [],
    };

    if (node.options) {
      treeNode.children = node.options
        .map((option: any) => {
          const childNode = buildNode(option.nextNodeId);
          if (childNode) {
            childNode.optionLabel = option.label;
            childNode.optionDescription = option.description;
          }
          return childNode;
        })
        .filter((cn: any): cn is HierarchicalNode => cn !== null);
    }

    visited.delete(nodeId); // Backtrack to allow node reuse in different branches
    return treeNode;
  };

  return buildNode(startNodeId);
};

// --- VISUAL COMPONENTS ---

const TreeNode = (props: { node: d3.HierarchyNode<HierarchicalNode>; onToggleNode: (id: string) => void; onSelectNode: (node: d3.HierarchyNode<HierarchicalNode>) => void }) => {
  const [isHovered, setIsHovered] = createSignal(false);

  const nodeColor = () => {
    const colors = {
      question: isHovered() ? '#2563eb' : '#3b82f6',
      recommendation: isHovered() ? '#047857' : '#059669',
    };
    return colors[props.node.data.type] || '#4b5563';
  };

  const specialtyColor = () => {
    const colors: Record<string, string> = {
      endodontics: '#ef4444',
      periodontics: '#f59e0b',
      'oral-surgery': '#8b5cf6',
    };
    return colors[props.node.data.specialty || ''] || '#6b7280';
  };

  const handleClick = () => {
    props.onSelectNode(props.node);
    if (props.node.children && props.node.children.length > 0) {
      props.onToggleNode(props.node.data.id);
    }
  };

  const getDisplayLabel = () => {
    const title = props.node.data.title || '';
    return title.length > 20 ? title.substring(0, 18) + '...' : title;
  };

  return (
    <g
      transform={`translate(${props.node.x}, ${props.node.y})`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      style={{
        cursor: 'pointer',
        filter: isHovered() ? 'url(#shadow-hover)' : 'url(#shadow)',
        transition: 'filter 0.2s ease-in-out',
      }}
    >
      {/* Node shape */}
      <Show when={props.node.data.type === 'question'}>
        <rect x="-60" y="-22" width="120" height="44" rx="10" fill={nodeColor()} stroke="#fff" stroke-width="3" />
      </Show>
      <Show when={props.node.data.type === 'recommendation'}>
        <polygon points="-55,0 -45,-20 45,-20 55,0 45,20 -45,20" fill={nodeColor()} stroke="#fff" stroke-width="3" />
      </Show>

      {/* Specialty Indicator */}
      <Show when={props.node.data.specialty}>
        <circle cx="45" cy="-30" r="10" fill={specialtyColor()} stroke="white" stroke-width="2" />
        <text x="45" y="-26" text-anchor="middle" fill="white" font-size="9" font-weight="bold" pointer-events="none">
          {props.node.data.specialty?.charAt(0).toUpperCase()}
        </text>
      </Show>

      {/* Node Label */}
      <text text-anchor="middle" dy="4" fill="white" font-size="11" font-weight="600" pointer-events="none">
        {getDisplayLabel()}
      </text>

      {/* Expand/Collapse Indicator */}
      <Show when={props.node.children && props.node.children.length > 0}>
        <circle cy="30" r="8" fill={props.node.data.expanded ? '#f87171' : '#4ade80'} stroke-width="2" stroke="#fff" />
        <text text-anchor="middle" dy="34" fill="white" font-size="12" font-weight="bold" pointer-events="none">
          {props.node.data.expanded ? '−' : '+'}
        </text>
      </Show>
    </g>
  );
};

const TreeLink = (props: { link: d3.HierarchyLink<HierarchicalNode> }) => {
  const linkPath = d3.linkVertical().source((d: any) => [d.source.x, d.source.y]).target((d: any) => [d.target.x, d.target.y]);
  return <path d={(linkPath as any)(props.link)} fill="none" stroke="#9ca3af" stroke-width="2" />;
};

const NodeDetails = (props: { node: HierarchicalNode }) => {
  // ... (Component remains the same, but ensure Tailwind classes are static if issues arise)
  return (
    <div class="bg-white rounded-lg shadow-lg p-4 max-w-md">
      <div class="flex items-center gap-2 mb-3">
        <div class={`w-3 h-3 rounded-full ${props.node.specialty === 'endodontics' ? 'bg-red-500' :
          props.node.specialty === 'periodontics' ? 'bg-yellow-500' :
            'bg-purple-500'
          }`}></div>
        <h3 class="font-bold text-lg text-gray-800">
          {props.node.title}
        </h3>
      </div>

      <Show when={props.node.question}>
        <p class="text-gray-600 mb-3 font-medium">{props.node.question}</p>
      </Show>

      <Show when={props.node.recommendation}>
        <div class="space-y-3">
          <div>
            <h4 class="font-semibold text-green-700">Treatment</h4>
            <p class="text-sm text-gray-600">{props.node.recommendation.name}</p>
            <p class="text-xs text-gray-500 mt-1">{props.node.recommendation.description}</p>
          </div>

          <Show when={props.node.recommendation.procedure}>
            <div>
              <h4 class="font-semibold text-blue-700 mb-1">Key Procedures</h4>
              <ul class="text-xs text-gray-600 space-y-1">
                <For each={props.node.recommendation.procedure.slice(0, 3)}>
                  {(step) => <li>• {step}</li>}
                </For>
                <Show when={props.node.recommendation.procedure.length > 3}>
                  <li class="text-gray-400">... and {props.node.recommendation.procedure.length - 3} more steps</li>
                </Show>
              </ul>
            </div>
          </Show>

          <Show when={props.node.recommendation.followUp}>
            <div>
              <h4 class="font-semibold text-purple-700">Follow-up</h4>
              <p class="text-xs text-gray-600">{props.node.recommendation.followUp}</p>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
};

// --- MAIN COMPONENT ---

const DentalDecisionTree = () => {
  const [selectedSpecialty, setSelectedSpecialty] = createSignal<'endodontics' | 'periodontics' | 'oral-surgery'>('endodontics');
  const [selectedNode, setSelectedNode] = createSignal<HierarchicalNode | null>(null);
  const [treeData, setTreeData] = createSignal<HierarchicalNode | null>(null);

  const specialties = [
    { id: 'endodontics', name: 'Endodontics', initial: 'endo-initial' },
    { id: 'periodontics', name: 'Periodontics', initial: 'perio-initial' },
    { id: 'oral-surgery', name: 'Oral Surgery', initial: 'surgery-initial' },
  ];

  const specialtyStyles = {
    endodontics: {
      selected: 'bg-red-500 text-white shadow-lg',
      unselected: 'bg-white text-red-600 border border-red-200 hover:bg-red-50',
      dot: 'bg-red-500',
    },
    periodontics: {
      selected: 'bg-yellow-500 text-white shadow-lg',
      unselected: 'bg-white text-yellow-600 border border-yellow-200 hover:bg-yellow-50',
      dot: 'bg-yellow-500',
    },
    'oral-surgery': {
      selected: 'bg-purple-500 text-white shadow-lg',
      unselected: 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-50',
      dot: 'bg-purple-500',
    },
  };

  createEffect(() => {
    const specialty = specialties.find(s => s.id === selectedSpecialty());
    if (!specialty) return;

    const tree = buildHierarchicalTree(specialty.initial);
    setTreeData(tree);
    setSelectedNode(tree); // Select root node on change
  });

  const filterExpandedNodes = (node: HierarchicalNode | null): HierarchicalNode | null => {
    if (!node) return null;
    const filteredNode = { ...node };
    if (node.children && node.expanded) {
      filteredNode.children = node.children.map(filterExpandedNodes).filter((cn): cn is HierarchicalNode => cn !== null);
    } else {
      filteredNode.children = [];
    }
    return filteredNode;
  };

  const layout = createMemo(() => {
    const tree = treeData();
    if (!tree) return null;

    const filteredData = filterExpandedNodes(tree);
    const root = d3.hierarchy(filteredData);

    const treeLayout = d3.tree().size([800, 500]).separation((a, b) => (a.parent === b.parent ? 2 : 2.5));
    const layoutRoot = treeLayout(root as any);

    const nodes = layoutRoot.descendants();
    const minX = d3.min(nodes, d => d.x) ?? 0;
    const maxX = d3.max(nodes, d => d.x) ?? 0;
    const width = maxX - minX;
    const centerOffset = (800 - width) / 2 - minX;

    nodes.forEach(node => {
      node.x += centerOffset + 50;
      node.y += 50;
    });

    return layoutRoot;
  });

  const toggleNode = (nodeId: string) => {
    const updateNodeExpansion = (node: HierarchicalNode | null): HierarchicalNode | null => {
      if (!node) return null;
      if (node.id === nodeId) {
        return { ...node, expanded: !node.expanded };
      }
      if (node.children) {
        return { ...node, children: node.children.map(updateNodeExpansion) as HierarchicalNode[] };
      }
      return node;
    };
    setTreeData(updateNodeExpansion(treeData()));
  };

  const selectNode = (node: d3.HierarchyPointNode<HierarchicalNode>) => {
    setSelectedNode(node.data);
  };



  return (
    <div class="w-full p-6 bg-gray-100 min-h-screen font-sans">
      <div class="mb-6">
        <h2 class="text-3xl font-bold text-gray-800 mb-4">Dental Decision Tree System</h2>
        <div class="flex gap-4 mb-4">
          <For each={specialties}>
            {(specialty) => (
              <button
                onClick={() => setSelectedSpecialty(specialty.id as 'endodontics' | 'periodontics' | 'oral-surgery')}
                class={`px-4 py-2 rounded-lg font-medium transition-all ${selectedSpecialty() === specialty.id
                    ? specialtyStyles[specialty.id as keyof typeof specialtyStyles].selected
                    : specialtyStyles[specialty.id as keyof typeof specialtyStyles].unselected
                  }`}
              >
                <div class="flex items-center gap-2">
                  <div class={`w-3 h-3 rounded-full ${specialtyStyles[specialty.id as keyof typeof specialtyStyles].dot}`}></div>
                  {specialty.name}
                </div>
              </button>
            )}
          </For>
        </div>
        {/* Legend ... */}
      </div>

      <div class="flex gap-6">
        <div class="flex-1 bg-white rounded-lg shadow-lg p-4">
          <Show when={layout()}>
            <svg width="900" height="600" class="rounded overflow-visible">
              <defs>
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.1" />
                </filter>
                <filter id="shadow-hover" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#000" flood-opacity="0.15" />
                </filter>
              </defs>
              <For each={(layout() as any)!.links()}>
                {(link) => (
                  <g>
                    <TreeLink link={link as d3.HierarchyLink<HierarchicalNode>} />
                    <Show when={(link.target.data as HierarchicalNode).optionLabel}>
                      <text
                        x={(link.source.x + link.target.x) / 2}
                        y={(link.source.y + link.target.y) / 2}
                        dy="-6"
                        text-anchor="middle"
                        fill="#4b5563"
                        font-size="10"
                        font-weight="500"
                        class="bg-white/50 backdrop-blur-sm p-1 rounded"
                      >
                        {(link.target.data as HierarchicalNode).optionLabel}
                      </text>
                    </Show>
                  </g>
                )}
              </For>
              <For each={(layout() as any)!.descendants()}>
                {(node) => <TreeNode node={node as d3.HierarchyPointNode<HierarchicalNode>} onToggleNode={toggleNode} onSelectNode={selectNode} />}
              </For>
            </svg>
          </Show>
        </div>

        <div class="w-80 flex-shrink-0">
          <Show when={selectedNode()} fallback={
            <div class="bg-white rounded-lg shadow-lg p-4">
              <h3 class="font-bold text-gray-600 mb-2">Node Details</h3>
              <p class="text-sm text-gray-500">Click on a node to view its information.</p>
            </div>
          }>
            <NodeDetails node={selectedNode()!} />
          </Show>
          {/* ... Other panels ... */}
        </div>
      </div>
    </div>
  );
};



