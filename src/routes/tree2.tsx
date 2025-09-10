import { createFileRoute } from '@tanstack/solid-router'
import { createSignal, createMemo, For, Show } from 'solid-js';
import * as d3 from 'd3';

export const Route = createFileRoute('/tree2')({
  component: RouteComponent,
})

function RouteComponent() {
  return <DecisionTreeHierarchical />
}

// Well-structured data types
const NodeType = {
  DECISION: 'decision',
  CHANCE: 'chance',
  OUTCOME: 'outcome'
};

const createNode = (id: string, label: string, type: string, value = null, probability = null) => ({
  id,
  label,
  type,
  value, // For outcome nodes
  probability, // For chance nodes
  children: [],
  expanded: true,
  metadata: {
    created: new Date(),
    confidence: type === NodeType.OUTCOME ? Math.random() : null
  }
});

// Sample decision tree data structure
const sampleTreeData = {
  ...createNode('root', 'Investment Decision', NodeType.DECISION),
  children: [
    {
      ...createNode('invest', 'Invest $10k', NodeType.CHANCE),
      probability: 0.7,
      children: [
        {
          ...createNode('high-return', 'High Return', NodeType.OUTCOME, 25000),
          probability: 0.4
        },
        {
          ...createNode('medium-return', 'Medium Return', NodeType.OUTCOME, 15000),
          probability: 0.4
        },
        {
          ...createNode('loss', 'Loss', NodeType.OUTCOME, -5000),
          probability: 0.2
        }
      ]
    },
    {
      ...createNode('save', 'Keep in Savings', NodeType.CHANCE),
      probability: 0.3,
      children: [
        {
          ...createNode('inflation-low', 'Low Inflation', NodeType.OUTCOME, 10500),
          probability: 0.6
        },
        {
          ...createNode('inflation-high', 'High Inflation', NodeType.OUTCOME, 9500),
          probability: 0.4
        }
      ]
    },
    {
      ...createNode('research', 'Research More Options', NodeType.DECISION),
      children: [
        {
          ...createNode('bonds', 'Government Bonds', NodeType.OUTCOME, 12000)
        },
        {
          ...createNode('stocks', 'Index Funds', NodeType.CHANCE),
          children: [
            {
              ...createNode('bull-market', 'Bull Market', NodeType.OUTCOME, 18000),
              probability: 0.7
            },
            {
              ...createNode('bear-market', 'Bear Market', NodeType.OUTCOME, 8000),
              probability: 0.3
            }
          ]
        }
      ]
    }
  ]
};

const TreeNode = (props) => {
  const [isHovered, setIsHovered] = createSignal(false);

  const nodeColor = () => {
    switch (props.node.data.type) {
      case NodeType.DECISION: return isHovered() ? '#4f46e5' : '#6366f1';
      case NodeType.CHANCE: return isHovered() ? '#dc2626' : '#ef4444';
      case NodeType.OUTCOME: return isHovered() ? '#059669' : '#10b981';
      default: return '#6b7280';
    }
  };

  const nodeShape = () => {
    switch (props.node.data.type) {
      case NodeType.DECISION: return 'rect';
      case NodeType.CHANCE: return 'circle';
      case NodeType.OUTCOME: return 'diamond';
      default: return 'circle';
    }
  };

  const formatValue = (value) => {
    if (value === null) return '';
    return value >= 0 ? `+$${value.toLocaleString()}` : `-$${Math.abs(value).toLocaleString()}`;
  };

  const toggleExpanded = () => {
    props.onToggleNode(props.node.data.id);
  };

  return (
    <g transform={`translate(${props.node.x}, ${props.node.y})`}>
      {/* Node shape */}
      <Show when={nodeShape() === 'rect'}>
        <rect
          x="-40"
          y="-15"
          width="80"
          height="30"
          rx="4"
          fill={nodeColor()}
          stroke="#ffffff"
          stroke-width="2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={toggleExpanded}
          style="cursor: pointer;"
        />
      </Show>

      <Show when={nodeShape() === 'circle'}>
        <circle
          r="20"
          fill={nodeColor()}
          stroke="#ffffff"
          stroke-width="2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={toggleExpanded}
          style="cursor: pointer;"
        />
      </Show>

      <Show when={nodeShape() === 'diamond'}>
        <polygon
          points="-25,0 0,-15 25,0 0,15"
          fill={nodeColor()}
          stroke="#ffffff"
          stroke-width="2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={toggleExpanded}
          style="cursor: pointer;"
        />
      </Show>

      {/* Node label */}
      <text
        text-anchor="middle"
        dy="4"
        fill="white"
        font-size="11"
        font-weight="600"
        pointer-events="none"
      >
        {props.node.data.label}
      </text>

      {/* Probability label */}
      <Show when={props.node.data.probability !== null}>
        <text
          text-anchor="middle"
          dy="35"
          fill="#374151"
          font-size="10"
          pointer-events="none"
        >
          p = {(props.node.data.probability * 100).toFixed(0)}%
        </text>
      </Show>

      {/* Value label */}
      <Show when={props.node.data.value !== null}>
        <text
          text-anchor="middle"
          dy="45"
          fill={props.node.data.value >= 0 ? '#059669' : '#dc2626'}
          font-size="12"
          font-weight="bold"
          pointer-events="none"
        >
          {formatValue(props.node.data.value)}
        </text>
      </Show>

      {/* Expand/collapse indicator */}
      <Show when={props.node.children && props.node.children.length > 0}>
        <text
          text-anchor="middle"
          dy="-25"
          fill="#6b7280"
          font-size="14"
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
      opacity="0.7"
    />
  );
};

const DecisionTreeHierarchical = () => {
  const [treeData, setTreeData] = createSignal(sampleTreeData);
  const [selectedNode, setSelectedNode] = createSignal(null);

  // Filter tree based on expanded state
  const filterExpandedNodes = (node) => {
    const filteredNode = { ...node };
    if (node.children && node.expanded) {
      filteredNode.children = node.children.map(filterExpandedNodes);
    } else {
      filteredNode.children = [];
    }
    return filteredNode;
  };

  const layout = createMemo(() => {
    const filteredData = filterExpandedNodes(treeData());
    const root = d3.hierarchy(filteredData);

    // Calculate tree layout
    const treeLayout = d3.tree()
      .size([600, 400])
      .separation((a, b) => a.parent === b.parent ? 1.5 : 2);

    const layoutRoot = treeLayout(root);

    // Center the tree
    const nodes = layoutRoot.descendants();
    const minX = d3.min(nodes, d => d.x);
    const maxX = d3.max(nodes, d => d.x);
    const width = maxX - minX;
    const centerOffset = (600 - width) / 2 - minX;

    nodes.forEach(node => {
      node.x += centerOffset + 100; // Add left margin
      node.y += 50; // Add top margin
    });

    return layoutRoot;
  });

  const toggleNode = (nodeId) => {
    const updateNodeExpansion = (node) => {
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

    setTreeData(updateNodeExpansion(treeData()));
  };

  const calculateExpectedValue = (node) => {
    if (node.data.type === NodeType.OUTCOME) {
      return node.data.value || 0;
    }
    if (node.children && node.children.length > 0) {
      return node.children.reduce((sum, child) => {
        const childValue = calculateExpectedValue(child);
        const probability = child.data.probability || 1;
        return sum + (childValue * probability);
      }, 0);
    }
    return 0;
  };

  const rootExpectedValue = () => {
    const root = layout();
    return calculateExpectedValue(root);
  };

  return (
    <div class="w-full p-6 bg-gray-50">
      <div class="mb-6">
        <h2 class="text-2xl font-bold text-gray-800 mb-2">
          Hierarchical Decision Tree
        </h2>
        <div class="flex gap-6 text-sm text-gray-600">
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-indigo-500 rounded"></div>
            <span>Decision Node</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-red-500 rounded-full"></div>
            <span>Chance Node</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-4 bg-green-500 transform rotate-45"></div>
            <span>Outcome Node</span>
          </div>
          <div class="ml-auto font-semibold">
            Expected Value: {rootExpectedValue().toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD'
            })}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-lg p-4 overflow-auto">
        <svg width="800" height="500" class="border rounded">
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
                onSelectNode={setSelectedNode}
              />
            )}
          </For>
        </svg>
      </div>

      <div class="mt-4 text-xs text-gray-500">
        <p>💡 Click on nodes to expand/collapse branches</p>
        <p>🔲 Square = Decision | 🔴 Circle = Chance | 🔶 Diamond = Outcome</p>
      </div>
    </div>
  );
};

// export default DecisionTreeHierarchical;
