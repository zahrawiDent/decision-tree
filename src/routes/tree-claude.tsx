import { createFileRoute } from '@tanstack/solid-router'

export const Route = createFileRoute('/tree-claude')({
  component: RouteComponent,
})

function RouteComponent() {
  return <HierarchicalTree />
}

import { createSignal, createMemo, createEffect, For, Show, onMount } from 'solid-js';
import * as d3 from 'd3';
import { decisionNodes } from '../data/decisionNodes';
import type { HierarchicalNode, TreeState } from '../types/hierarchicalTree';
import { transformToHierarchicalTree, filterExpandedNodes, toggleNodeExpansion } from '../utils/treeTransformers';
import { SPECIALTY_CONFIGS, EVIDENCE_LEVELS, DEFAULT_LAYOUT_CONFIG } from '../types/hierarchicalTree';

interface HierarchicalTreeProps {
  specialty?: string;
  width?: number;
  height?: number;
  onNodeSelect?: (node: HierarchicalNode | null) => void;
}

function HierarchicalTree(props: HierarchicalTreeProps) {
  const [treeState, setTreeState] = createSignal<TreeState>({
    selectedNode: null,
    hoveredNode: null,
    expandedNodes: new Set(),
    specialty: props.specialty || 'endodontics',
    zoom: 1,
    pan: { x: 0, y: 0 }
  });

  const [treeData, setTreeData] = createSignal<HierarchicalNode | null>(null);
  const [isLoading, setIsLoading] = createSignal(false);

  let svgRef: SVGSVGElement | undefined;

  // Get current specialty config
  const currentSpecialty = createMemo(() =>
    SPECIALTY_CONFIGS.find(s => s.id === treeState().specialty) || SPECIALTY_CONFIGS[0]
  );

  // Build tree data when specialty changes
  createEffect(() => {
    setIsLoading(true);
    const specialty = currentSpecialty();
    const tree = transformToHierarchicalTree(decisionNodes, specialty.rootNodeId);
    setTreeData(tree);
    setTreeState(prev => ({ ...prev, selectedNode: tree }));
    setIsLoading(false);
  });

  // Filter tree based on expanded state
  const filteredTree = createMemo(() => {
    const tree = treeData();
    return tree ? filterExpandedNodes(tree) : null;
  });

  // D3 layout computation
  const layout = createMemo(() => {
    const tree = filteredTree();
    if (!tree) return null;

    const root = d3.hierarchy(tree);
    const treeLayout = d3.tree<HierarchicalNode>()
      .size([(props.width || DEFAULT_LAYOUT_CONFIG.width) - 400, (props.height || DEFAULT_LAYOUT_CONFIG.height) - 200])
      .separation((a, b) => (a.parent === b.parent ? 3 : 4));

    const layoutRoot = treeLayout(root);

    // Center the tree
    const nodes = layoutRoot.descendants();
    const minX = d3.min(nodes, d => d.x) ?? 0;
    const maxX = d3.max(nodes, d => d.x) ?? 0;
    const width = maxX - minX;
    const centerOffset = ((props.width || DEFAULT_LAYOUT_CONFIG.width) - 400 - width) / 2 - minX;

    nodes.forEach(node => {
      if (node.x !== undefined) node.x = node.x + centerOffset + 200;
      if (node.y !== undefined) node.y = node.y + 100;
    });

    return layoutRoot;
  });

  // Event handlers
  const handleSpecialtyChange = (specialtyId: string) => {
    setTreeState(prev => ({ ...prev, specialty: specialtyId }));
  };

  const handleNodeClick = (node: HierarchicalNode) => {
    console.log('click')
    setTreeState(prev => ({ ...prev, selectedNode: node }));
    props.onNodeSelect?.(node);
  };

  const handleNodeToggle = (nodeId: string) => {
    const updatedTree = toggleNodeExpansion(treeData(), nodeId);
    setTreeData(updatedTree);
    setTreeState(prev => ({
      ...prev,
      expandedNodes: new Set([...prev.expandedNodes, nodeId])
    }));
  };

  const handleNodeHover = (node: HierarchicalNode | null) => {
    setTreeState(prev => ({ ...prev, hoveredNode: node }));
  };

  // Render the tree
  const renderTree = () => {
    if (!svgRef || !layout()) return;

    const svg = d3.select(svgRef);
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${treeState().pan.x}, ${treeState().pan.y}) scale(${treeState().zoom})`);

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event) => {
        setTreeState(prev => ({
          ...prev,
          zoom: event.transform.k,
          pan: { x: event.transform.x, y: event.transform.y }
        }));
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Test click handler on SVG
    svg.on('click', () => {
      console.log('SVG clicked');
    });

    // Add a test rectangle to verify click events work
    g.append('rect')
      .attr('x', 10)
      .attr('y', 10)
      .attr('width', 100)
      .attr('height', 50)
      .attr('fill', 'red')
      .style('cursor', 'pointer')
      .on('click', (event) => {
        console.log('Test rectangle clicked!');
        event.stopPropagation();
      });

    // Create links
    g.selectAll('.link')
      .data(layout()!.links())
      .enter().append('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical<d3.HierarchyLink<HierarchicalNode>, d3.HierarchyNode<HierarchicalNode>>()
        .x(d => d.x || 0)
        .y(d => d.y || 0))
      .attr('fill', 'none')
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 2)
      .attr('opacity', 0.7);

    // No edge labels needed since we have separate option nodes

    // Create nodes
    const nodes = layout()!.descendants();
    console.log('Creating nodes:', nodes.length, nodes);

    const nodeGroup = g.selectAll('.node')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x}, ${d.y})`)
      .style('cursor', 'pointer')
      .style('pointer-events', 'all');

    // Node shapes - all rectangles with different colors
    nodeGroup.each(function(d) {
      const group = d3.select(this);
      const node = d.data;
      console.log('Creating node shape for:', node.id, node.title);
      const isSelected = treeState().selectedNode?.id === node.id;
      const isHovered = treeState().hoveredNode?.id === node.id;
      const specialty = currentSpecialty();

      // Determine node type and styling
      let nodeColor, nodeWidth, nodeHeight;

      if (node.optionLabel) {
        // Option nodes - smaller, different color
        nodeColor = isSelected ? '#f59e0b' : isHovered ? '#fbbf24' : '#d97706';
        nodeWidth = 120;
        nodeHeight = 40;
      } else if (node.type === 'question') {
        // Question nodes - blue rectangles
        nodeColor = isSelected ? '#3b82f6' : isHovered ? '#60a5fa' : '#4f46e5';
        nodeWidth = 140;
        nodeHeight = 50;
      } else {
        // Recommendation nodes - green rectangles
        nodeColor = isSelected ? '#10b981' : isHovered ? '#34d399' : '#059669';
        nodeWidth = 140;
        nodeHeight = 50;
      }

      // Main node shape - rectangle
      group.append('rect')
        .attr('x', -nodeWidth / 2)
        .attr('y', -nodeHeight / 2)
        .attr('width', nodeWidth)
        .attr('height', nodeHeight)
        .attr('rx', 8)
        .attr('fill', nodeColor)
        .attr('stroke', 'white')
        .attr('stroke-width', 3)
        .attr('filter', 'url(#node-shadow)');

      // Specialty indicator - only for main nodes, not options
      if (!node.optionLabel) {
        group.append('circle')
          .attr('cx', nodeWidth / 2 - 10)
          .attr('cy', -nodeHeight / 2 - 10)
          .attr('r', 8)
          .attr('fill', specialty.color)
          .attr('stroke', 'white')
          .attr('stroke-width', 2);

        group.append('text')
          .attr('x', nodeWidth / 2 - 10)
          .attr('y', -nodeHeight / 2 - 6)
          .attr('text-anchor', 'middle')
          .attr('fill', 'white')
          .attr('font-size', 8)
          .attr('font-weight', 'bold')
          .text(specialty.name.charAt(0).toUpperCase());
      }

      // Node text
      const displayText = node.optionLabel || node.title;
      const shortText = displayText.length > 15 ? displayText.substring(0, 13) + '...' : displayText;

      group.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', 4)
        .attr('fill', 'white')
        .attr('font-size', node.optionLabel ? 10 : 11)
        .attr('font-weight', '600')
        .text(shortText);

      // Expand/collapse indicator - only for main nodes with children
      if (!node.optionLabel && node.children && node.children.length > 0) {
        group.append('circle')
          .attr('cy', nodeHeight / 2 + 15)
          .attr('r', 8)
          .attr('fill', node.expanded ? '#ef4444' : '#10b981')
          .attr('stroke', 'white')
          .attr('stroke-width', 2);

        group.append('text')
          .attr('text-anchor', 'middle')
          .attr('dy', nodeHeight / 2 + 19)
          .attr('fill', 'white')
          .attr('font-size', 12)
          .attr('font-weight', 'bold')
          .text(node.expanded ? '−' : '+');
      }
    });

    // Add event listeners to the nodeGroup
    nodeGroup
      .on('click', (event, d) => {
        event.stopPropagation();
        console.log('Node clicked:', d.data);
        handleNodeClick(d.data);
        if (d.data.children && d.data.children.length > 0) {
          handleNodeToggle(d.data.id);
        }
      })
      .on('mouseenter', (_, d) => {
        handleNodeHover(d.data);
      })
      .on('mouseleave', () => {
        handleNodeHover(null);
      });

    // Add SVG filters
    const defs = svg.append('defs');
    defs.append('filter')
      .attr('id', 'node-shadow')
      .append('feDropShadow')
      .attr('dx', 2)
      .attr('dy', 2)
      .attr('stdDeviation', 3)
      .attr('flood-opacity', 0.3);
  };

  // Re-render when layout changes
  createEffect(() => {
    renderTree();
  });

  onMount(() => {
    renderTree();
  });

  return (
    <div class="hierarchical-tree-container">
      {/* Header */}
      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-3xl font-bold text-gray-800 mb-2">
              Hierarchical Decision Tree
            </h2>
            <p class="text-gray-600">
              Interactive visualization of {currentSpecialty().name} treatment protocols
            </p>
          </div>
        </div>

        {/* Specialty Selector */}
        <div class="flex flex-wrap gap-2 mb-4">
          <span class="text-sm font-medium text-gray-700 mr-2">Specialty:</span>
          <For each={SPECIALTY_CONFIGS}>
            {(specialty) => (
              <button
                onClick={() => handleSpecialtyChange(specialty.id)}
                class={`px-4 py-2 rounded-lg font-medium transition-all ${treeState().specialty === specialty.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
              >
                <div class="flex items-center gap-2">
                  <div
                    class="w-3 h-3 rounded-full"
                    style={{ 'background-color': specialty.color }}
                  ></div>
                  {specialty.name}
                </div>
              </button>
            )}
          </For>
        </div>

        {/* Legend */}
        <div class="flex flex-wrap gap-6 text-sm text-gray-600">
          <div class="flex items-center gap-2">
            <div class="w-4 h-6 bg-blue-500 rounded"></div>
            <span>Question Node</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-6 bg-green-500 rounded"></div>
            <span>Recommendation</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-4 h-6 bg-orange-500 rounded"></div>
            <span>Decision Option</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Collapsed</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Expanded</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div class="flex gap-6">
        {/* Tree Visualization */}
        <div class="flex-1 bg-white rounded-lg shadow-lg p-4">
          <Show when={isLoading()} fallback={
            <div class="border border-gray-200 rounded overflow-hidden">
              <svg
                ref={svgRef}
                width={props.width || DEFAULT_LAYOUT_CONFIG.width}
                height={props.height || DEFAULT_LAYOUT_CONFIG.height}
                class="w-full h-full"
              />
            </div>
          }>
            <div class="flex items-center justify-center h-96">
              <div class="text-center">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p class="text-gray-600">Loading decision tree...</p>
              </div>
            </div>
          </Show>
        </div>

        {/* Enhanced Node Details Panel */}
        <div class="w-96 flex-shrink-0">
          <Show when={treeState().selectedNode} fallback={
            <div class="bg-white rounded-lg shadow-lg p-6">
              <div class="text-center">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <h3 class="text-lg font-semibold text-gray-700 mb-2">Select a Node</h3>
                <p class="text-sm text-gray-500">Click on any node in the tree to view detailed information about questions, options, and treatment recommendations.</p>
              </div>
            </div>
          }>
            <EnhancedNodeDetailsPanel node={treeState().selectedNode!} />
          </Show>
        </div>
      </div>

      {/* Instructions */}
      <div class="mt-6 bg-blue-50 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-blue-800 mb-2">How to use:</h3>
        <ul class="text-sm text-blue-700 space-y-1">
          <li>• <strong>Zoom:</strong> Use mouse wheel to zoom in/out</li>
          <li>• <strong>Pan:</strong> Click and drag to move around the tree</li>
          <li>• <strong>Expand/Collapse:</strong> Click on nodes to expand or collapse branches</li>
          <li>• <strong>Select:</strong> Click on any node to view detailed information</li>
        </ul>
      </div>
    </div>
  );
}

// Enhanced Node Details Panel Component
function EnhancedNodeDetailsPanel(props: { node: HierarchicalNode }) {
  const node = props.node;
  const specialty = SPECIALTY_CONFIGS.find(s => s.id === node.specialty);
  const evidenceConfig = EVIDENCE_LEVELS.find(e => e.level === node.evidenceLevel);

  return (
    <div class="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div class="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <div class="flex items-center gap-3 mb-3">
          <div
            class="w-4 h-4 rounded-full"
            style={{ 'background-color': specialty?.color || '#6b7280' }}
          ></div>
          <div>
            <h3 class="text-xl font-bold">{node.title}</h3>
            <p class="text-blue-100 text-sm">{specialty?.name} • {node.type === 'question' ? 'Question Node' : 'Treatment Node'}</p>
          </div>
        </div>

        <Show when={node.evidenceLevel && evidenceConfig}>
          <div class="flex items-center gap-2">
            <div
              class="w-3 h-3 rounded"
              style={{ 'background-color': evidenceConfig?.color }}
            ></div>
            <span class="text-sm font-medium">
              Evidence Level: {evidenceConfig?.label}
            </span>
          </div>
        </Show>
      </div>

      {/* Content */}
      <div class="p-6 space-y-6">
        {/* Question Section */}
        <Show when={node.question}>
          <div>
            <h4 class="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Clinical Question
            </h4>
            <div class="bg-blue-50 rounded-lg p-4">
              <p class="text-gray-700 font-medium">{node.question}</p>
            </div>
          </div>
        </Show>

        {/* Options Section for Question Nodes */}
        <Show when={node.type === 'question' && node.children && node.children.length > 0}>
          <div>
            <h4 class="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
              </svg>
              Decision Options
            </h4>
            <div class="space-y-2">
              <For each={node.children}>
                {(child) => (
                  <div class="bg-gray-50 rounded-lg p-3 border-l-4 border-green-500">
                    <div class="flex items-center justify-between">
                      <div>
                        <p class="font-medium text-gray-800">{child.optionLabel || child.title}</p>
                        <Show when={child.optionDescription}>
                          <p class="text-sm text-gray-600 mt-1">{child.optionDescription}</p>
                        </Show>
                      </div>
                      <div class="text-xs text-gray-500">
                        → {child.children?.[0]?.title || 'Next step'}
                      </div>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </Show>

        {/* Option Node Information */}
        <Show when={node.optionLabel}>
          <div>
            <h4 class="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
              </svg>
              Decision Option
            </h4>
            <div class="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-500">
              <h5 class="font-semibold text-orange-800 mb-2">{node.optionLabel}</h5>
              <Show when={node.optionDescription}>
                <p class="text-gray-700">{node.optionDescription}</p>
              </Show>
            </div>
          </div>
        </Show>

        {/* Treatment Recommendation Section */}
        <Show when={node.recommendation}>
          <div>
            <h4 class="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Treatment Recommendation
            </h4>

            <div class="space-y-4">
              <div class="bg-green-50 rounded-lg p-4">
                <h5 class="font-semibold text-green-800 mb-2">{node.recommendation?.name}</h5>
                <p class="text-gray-700">{node.recommendation?.description}</p>
              </div>

              <Show when={node.recommendation?.procedure}>
                <div>
                  <h5 class="font-semibold text-gray-700 mb-2">Procedure Steps</h5>
                  <ol class="list-decimal list-inside space-y-1 text-sm text-gray-600">
                    <For each={node.recommendation?.procedure || []}>
                      {(step, index) => (
                        <li class="bg-gray-50 p-2 rounded">
                          <span class="font-medium text-gray-500">{index() + 1}.</span> {step}
                        </li>
                      )}
                    </For>
                  </ol>
                </div>
              </Show>

              <Show when={node.recommendation?.contraindications}>
                <div>
                  <h5 class="font-semibold text-red-700 mb-2">⚠️ Contraindications</h5>
                  <ul class="space-y-1">
                    <For each={node.recommendation?.contraindications || []}>
                      {(contraindication) => (
                        <li class="text-sm text-red-600 bg-red-50 p-2 rounded">• {contraindication}</li>
                      )}
                    </For>
                  </ul>
                </div>
              </Show>

              <Show when={node.recommendation?.alternatives}>
                <div>
                  <h5 class="font-semibold text-blue-700 mb-2">Alternative Options</h5>
                  <ul class="space-y-1">
                    <For each={node.recommendation?.alternatives || []}>
                      {(alternative) => (
                        <li class="text-sm text-blue-600 bg-blue-50 p-2 rounded">• {alternative}</li>
                      )}
                    </For>
                  </ul>
                </div>
              </Show>

              <Show when={node.recommendation?.followUp}>
                <div>
                  <h5 class="font-semibold text-purple-700 mb-2">📅 Follow-up Care</h5>
                  <p class="text-sm text-gray-700 bg-purple-50 p-3 rounded">{node.recommendation?.followUp}</p>
                </div>
              </Show>

              <Show when={node.recommendation?.references}>
                <div>
                  <h5 class="font-semibold text-gray-700 mb-2">📚 References</h5>
                  <ul class="space-y-1">
                    <For each={node.recommendation?.references || []}>
                      {(reference) => (
                        <li class="text-xs text-gray-600 bg-gray-50 p-2 rounded">• {reference}</li>
                      )}
                    </For>
                  </ul>
                </div>
              </Show>
            </div>
          </div>
        </Show>

        {/* Node Metadata */}
        <div class="border-t pt-4">
          <h5 class="text-sm font-semibold text-gray-500 mb-2">Node Information</h5>
          <div class="grid grid-cols-2 gap-2 text-xs text-gray-600">
            <div>ID: {node.id}</div>
            <div>Type: {node.type}</div>
            <div>Specialty: {node.specialty}</div>
            <div>Children: {node.children?.length || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
