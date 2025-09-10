import { createFileRoute } from '@tanstack/solid-router'
import { createSignal, createMemo, For, Show } from 'solid-js';
import * as d3 from 'd3';
import { decisionNodes } from '../data/decisionNodes';

export const Route = createFileRoute('/tree4')({
  component: RouteComponent,
})

function RouteComponent() {
  return <DentalDecisionTree />
}

// Data structure from your dental decision tree

// Transform dental data into hierarchical tree structure
const buildHierarchicalTree = (startNodeId) => {
  const visited = new Set();

  const buildNode = (nodeId) => {
    if (!nodeId || visited.has(nodeId) || !decisionNodes[nodeId]) {
      return null;
    }

    visited.add(nodeId);
    const node = decisionNodes[nodeId];

    const treeNode = {
      id: node.id,
      title: node.title,
      type: node.type,
      specialty: node.specialty,
      question: node.question,
      recommendation: node.recommendation,
      evidenceLevel: node.evidenceLevel,
      expanded: true,
      children: []
    };

    if (node.options) {
      treeNode.children = node.options
        .map(option => {
          const childNode = buildNode(option.nextNodeId);
          if (childNode) {
            childNode.optionLabel = option.label;
            childNode.optionDescription = option.description;
          }
          return childNode;
        })
        .filter(Boolean);
    }

    return treeNode;
  };

  return buildNode(startNodeId);
};

const TreeNode = (props) => {
  const [isHovered, setIsHovered] = createSignal(false);

  const nodeColor = () => {
    const colors = {
      question: isHovered() ? '#3b82f6' : '#60a5fa',
      recommendation: isHovered() ? '#059669' : '#10b981'
    };
    return colors[props.node.data.type] || '#6b7280';
  };

  const specialtyColor = () => {
    const colors = {
      endodontics: '#ef4444',
      periodontics: '#f59e0b',
      'oral-surgery': '#8b5cf6'
    };
    return colors[props.node.data.specialty] || '#6b7280';
  };

  const toggleExpanded = () => {
    props.onToggleNode(props.node.data.id);
  };

  const getDisplayLabel = () => {
    if (props.node.data.optionLabel) {
      return props.node.data.optionLabel;
    }
    return props.node.data.title?.length > 20
      ? props.node.data.title.substring(0, 18) + '...'
      : props.node.data.title;
  };

  return (
    <g transform={`translate(${props.node.x}, ${props.node.y})`}>
      {/* Node shape based on type */}
      <Show when={props.node.data.type === 'question'}>
        <rect
          x="-50"
          y="-20"
          width="100"
          height="40"
          rx="8"
          fill={nodeColor()}
          stroke="#ffffff"
          stroke-width="3"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={toggleExpanded}
          style="cursor: pointer;"
        />
      </Show>

      <Show when={props.node.data.type === 'recommendation'}>
        <polygon
          points="-45,0 -35,-18 35,-18 45,0 35,18 -35,18"
          fill={nodeColor()}
          stroke="#ffffff"
          stroke-width="3"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={toggleExpanded}
          style="cursor: pointer;"
        />
      </Show>

      {/* Specialty indicator */}
      <circle
        cx="35"
        cy="-35"
        r="8"
        fill={specialtyColor()}
        stroke="white"
        stroke-width="2"
      />
      <text
        x="35"
        y="-30"
        text-anchor="middle"
        fill="white"
        font-size="8"
        font-weight="bold"
        pointer-events="none"
      >
        {props.node.data.specialty?.charAt(0).toUpperCase()}
      </text>

      {/* Node label */}
      <text
        text-anchor="middle"
        dy="4"
        fill="white"
        font-size="10"
        font-weight="600"
        pointer-events="none"
      >
        {getDisplayLabel()}
      </text>

      {/* Evidence level for recommendations */}
      <Show when={props.node.data.evidenceLevel}>
        <text
          text-anchor="middle"
          dy="35"
          fill="#374151"
          font-size="10"
          font-weight="bold"
          pointer-events="none"
        >
          Evidence: {props.node.data.evidenceLevel}
        </text>
      </Show>

      {/* Expand/collapse indicator */}
      <Show when={props.node.children && props.node.children.length > 0}>
        <text
          text-anchor="middle"
          dy="-30"
          fill="#374151"
          font-size="16"
          pointer-events="none"
        >
          {props.node.data.expanded ? '−' : '+'}
        </text>
      </Show>
    </g>
  );
};

const TreeLink = (props) => {
  const linkPath = d3.linkVertical()
    .x(d => d.x)
    .y(d => d.y);

  return (
    <path
      d={linkPath(props.link)}
      fill="none"
      stroke="#9ca3af"
      stroke-width="2"
      opacity="0.8"
    />
  );
};

const NodeDetails = (props) => {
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

function DentalDecisionTree() {
  const [selectedSpecialty, setSelectedSpecialty] = createSignal('endodontics');
  const [selectedNode, setSelectedNode] = createSignal(null);
  const [treeData, setTreeData] = createSignal(null);

  const specialties = [
    { id: 'endodontics', name: 'Endodontics', color: 'red', initial: 'endo-initial' },
    { id: 'periodontics', name: 'Periodontics', color: 'yellow', initial: 'perio-initial' },
    { id: 'oral-surgery', name: 'Oral Surgery', color: 'purple', initial: 'surgery-initial' }
  ];

  // Build tree when specialty changes
  const currentTree = createMemo(() => {
    const specialty = specialties.find(s => s.id === selectedSpecialty());
    if (!specialty) return null;

    const tree = buildHierarchicalTree(specialty.initial);
    setTreeData(tree);
    return tree;
  });

  // Filter tree based on expanded state
  const filterExpandedNodes = (node) => {
    if (!node) return null;
    const filteredNode = { ...node };
    if (node.children && node.expanded) {
      filteredNode.children = node.children
        .map(filterExpandedNodes)
        .filter(Boolean);
    } else {
      filteredNode.children = [];
    }
    return filteredNode;
  };

  const layout = createMemo(() => {
    const tree = currentTree();
    if (!tree) return null;

    const filteredData = filterExpandedNodes(tree);
    const root = d3.hierarchy(filteredData);

    const treeLayout = d3.tree()
      .size([800, 500])
      .separation((a, b) => a.parent === b.parent ? 2 : 2.5);

    const layoutRoot = treeLayout(root);

    // Center the tree
    const nodes = layoutRoot.descendants();
    const minX = d3.min(nodes, d => d.x);
    const maxX = d3.max(nodes, d => d.x);
    const width = maxX - minX;
    const centerOffset = (800 - width) / 2 - minX;

    nodes.forEach(node => {
      node.x += centerOffset + 50;
      node.y += 50;
    });

    return layoutRoot;
  });

  const toggleNode = (nodeId) => {
    const updateNodeExpansion = (node) => {
      if (!node) return null;
      if (node.id === nodeId) {
        return { ...node, expanded: !node.expanded };
      }
      if (node.children) {
        return {
          ...node,
          children: node.children.map(updateNodeExpansion)
        };
      }
      return node;
    };

    const updatedTree = updateNodeExpansion(treeData());
    setTreeData(updatedTree);
  };

  const selectNode = (node) => {
    setSelectedNode(node.data);
  };

  return (
    <div class="w-full p-6 bg-gray-50 min-h-screen">
      <div class="mb-6">
        <h2 class="text-3xl font-bold text-gray-800 mb-4">
          Dental Decision Tree System
        </h2>

        {/* Specialty Selector */}
        <div class="flex gap-4 mb-4">
          <For each={specialties}>
            {(specialty) => (
              <button
                onClick={() => setSelectedSpecialty(specialty.id)}
                class={`px-4 py-2 rounded-lg font-medium transition-all ${selectedSpecialty() === specialty.id
                  ? `bg-${specialty.color}-500 text-white shadow-lg`
                  : `bg-white text-${specialty.color}-600 border border-${specialty.color}-200 hover:bg-${specialty.color}-50`
                  }`}
              >
                <div class="flex items-center gap-2">
                  <div class={`w-3 h-3 rounded-full bg-${specialty.color}-500`}></div>
                  {specialty.name}
                </div>
              </button>
            )}
          </For>
        </div>

        <div class="text-sm text-gray-600 flex gap-6">
          <div class="flex items-center gap-2">
            <div class="w-4 h-6 bg-blue-400 rounded"></div>
            <span>Question Node</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-6 h-4 bg-green-500" style="clip-path: polygon(20% 0%, 80% 0%, 100% 50%, 80% 100%, 20% 100%, 0% 50%)"></div>
            <span>Recommendation</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-red-500 rounded-full"></div>
            <span>E = Endodontics</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-yellow-500 rounded-full"></div>
            <span>P = Periodontics</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-purple-500 rounded-full"></div>
            <span>S = Oral Surgery</span>
          </div>
        </div>
      </div>

      <div class="flex gap-6">
        {/* Main Tree Visualization */}
        <div class="flex-1 bg-white rounded-lg shadow-lg p-4">
          <Show when={layout()}>
            <svg width="900" height="600" class="border rounded overflow-visible">
              {/* Links */}
              <For each={layout().links()}>
                {(link) => <TreeLink link={link} />}
              </For>

              {/* Nodes */}
              <For each={layout().descendants()}>
                {(node) => (
                  <TreeNode
                    node={node}
                    onToggleNode={toggleNode}
                    onSelectNode={selectNode}
                  />
                )}
              </For>
            </svg>
          </Show>
        </div>

        {/* Node Details Panel */}
        <div class="w-80">
          <Show when={selectedNode()} fallback={
            <div class="bg-white rounded-lg shadow-lg p-4">
              <h3 class="font-bold text-gray-600 mb-2">Node Details</h3>
              <p class="text-sm text-gray-500">Click on a node to view detailed information</p>
            </div>
          }>
            <NodeDetails node={selectedNode()} />
          </Show>

          {/* Legend */}
          <div class="bg-white rounded-lg shadow-lg p-4 mt-4">
            <h3 class="font-bold text-gray-700 mb-3">Evidence Levels</h3>
            <div class="space-y-2 text-sm">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-green-600 rounded"></div>
                <span><strong>A:</strong> Strong evidence</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-yellow-600 rounded"></div>
                <span><strong>B:</strong> Moderate evidence</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 bg-red-600 rounded"></div>
                <span><strong>C:</strong> Limited evidence</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-6 text-xs text-gray-500 bg-white rounded-lg p-3">
        <p class="mb-1">💡 <strong>Usage:</strong> Click on nodes to expand/collapse decision paths</p>
        <p class="mb-1">🔍 <strong>Navigation:</strong> Use specialty tabs to switch between treatment domains</p>
        <p>📋 <strong>Clinical Use:</strong> This tool provides evidence-based decision support for dental practitioners</p>
      </div>
    </div>
  );
};


