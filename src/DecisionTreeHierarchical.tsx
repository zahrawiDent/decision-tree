
import { createEffect, createSignal, onMount } from 'solid-js';
import * as d3 from 'd3';

// Import data directly
const decisionNodes: Record<string, DecisionNode> = {
  // Endodontics Decision Tree
  'endo-initial': {
    id: 'endo-initial',
    type: 'question' as const,
    specialty: 'endodontics',
    title: 'Initial Endodontic Assessment',
    question: 'What is the primary presenting symptom?',
    options: [
      {
        id: 'spontaneous-pain',
        label: 'Spontaneous pain',
        description: 'Patient reports unprovoked pain',
        nextNodeId: 'endo-vitality-test'
      }
    ]
  }
};

// Simple graph conversion
const convertToGraph = (tree: Record<string, DecisionNode>) => {
  const nodes = Object.values(tree).map((node: DecisionNode) => ({
    id: node.id,
    title: node.title,
    type: node.type,
    specialty: node.specialty
  }));

  const edges: any[] = [];
  Object.values(tree).forEach((node: DecisionNode) => {
    if (node.type === 'question' && node.options) {
      node.options.forEach((option: any) => {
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

type DecisionNode = {
  id: string;
  type: 'question' | 'recommendation';
  specialty: string;
  title: string;
  question?: string;
  options?: any[];
};

interface DecisionTreeHierarchicalProps {
  specialty?: string;
  width?: number;
  height?: number;
}

export const DecisionTreeHierarchical = (props: DecisionTreeHierarchicalProps) => {
  const [specialty] = createSignal(props.specialty || 'endodontics');
  const [width] = createSignal(props.width || 1000);
  const [height] = createSignal(props.height || 800);

  let svgRef: SVGSVGElement | undefined;

  const renderTree = () => {
    console.log('DecisionTreeHierarchical renderTree called with specialty:', specialty());
    if (!svgRef) return;

    // Clear previous content
    d3.select(svgRef).selectAll('*').remove();

    // Filter nodes by specialty
    const filteredNodes = Object.values(decisionNodes).filter((node: DecisionNode) => node.specialty === specialty());
    const filteredTree: Record<string, DecisionNode> = {};
    filteredNodes.forEach((node: DecisionNode) => {
      filteredTree[node.id] = node;
    });

    // Convert to graph format
    const graph = convertToGraph(filteredTree);

    // Create hierarchical data structure
    const rootNodeId = specialty() === 'endodontics' ? 'endo-initial' :
      specialty() === 'periodontics' ? 'perio-initial' :
        specialty() === 'oral-surgery' ? 'surgery-initial' : null;

    console.log('Available nodes:', graph.nodes.map((n: any) => n.id));
    console.log('Looking for root node:', rootNodeId);

    const rootNode = graph.nodes.find((node: any) => node.id === rootNodeId);
    let treeData: any;

    if (!rootNode) {
      console.log('Root node not found, using simple fallback data');
      treeData = {
        id: 'fallback-root',
        title: 'No Data Available',
        type: 'question',
        specialty: specialty(),
        children: []
      };
    } else {
      console.log('Found root node:', rootNode);
      // Build tree structure
      const buildTree = (node: any, visited = new Set()): any => {
        if (visited.has(node.id)) return null;
        visited.add(node.id);

        const children = graph.edges
          .filter((edge: any) => edge.from === node.id)
          .map((edge: any) => {
            const childNode = graph.nodes.find((n: any) => n.id === edge.to);
            return childNode ? { ...childNode, edgeLabel: edge.label } : null;
          })
          .filter(Boolean)
          .map((child: any) => buildTree(child, visited))
          .filter(Boolean);

        console.log(`Node ${node.id} has ${children.length} children`);
        return {
          ...node,
          children: children.length > 0 ? children : undefined
        };
      };

      treeData = buildTree(rootNode);
    }
    console.log('Tree data:', treeData);

    // Create SVG
    const svg = d3.select(svgRef)
      .attr('width', width())
      .attr('height', height())
      .style('border', '1px solid #ccc'); // Add border for debugging

    const g = svg.append('g')
      .attr('transform', `translate(0, 50)`);

    // Add a test rectangle to make sure D3 is working
    g.append('rect')
      .attr('x', 10)
      .attr('y', 10)
      .attr('width', 50)
      .attr('height', 50)
      .attr('fill', 'red');

    console.log('SVG element:', svgRef);
    console.log('SVG selection:', svg);
    console.log('SVG created with dimensions:', width(), height());

    // Create tree layout
    const treeLayout = d3.tree()
      .size([width() - 200, height() - 200]);

    const root = d3.hierarchy(treeData);
    treeLayout(root);

    console.log('Tree layout applied:', root);

    // Create links
    g.selectAll('.link')
      .data(root.links())
      .enter().append('path')
      .attr('class', 'link')
      .attr('d', (d: any) => {
        return `M${d.source.x},${d.source.y}L${d.target.x},${d.target.y}`;
      })
      .attr('fill', 'none')
      .attr('stroke', '#999')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5,5');

    // Create edge labels
    g.selectAll('.edge-label')
      .data(root.links())
      .enter().append('text')
      .attr('class', 'edge-label')
      .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
      .attr('y', (d: any) => (d.source.y + d.target.y) / 2 - 10)
      .attr('text-anchor', 'middle')
      .attr('font-size', 10)
      .attr('fill', '#666')
      .text((d: any) => d.target.data.edgeLabel || '');

    // Create nodes
    const node = g.selectAll('.node')
      .data(root.descendants())
      .enter().append('g')
      .attr('class', 'node')
      .attr('transform', (d: any) => {
        console.log(`Node ${d.data.id} positioned at: ${d.x}, ${d.y}`);
        return `translate(${d.x}, ${d.y})`;
      });

    // Add circles to nodes
    node.append('circle')
      .attr('r', 30)
      .attr('fill', (d: any) => d.data.type === 'question' ? '#4CAF50' : '#2196F3')
      .attr('stroke', '#fff')
      .attr('stroke-width', 3);

    // Add node labels
    node.append('text')
      .attr('dy', 45)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .attr('font-weight', 'bold')
      .attr('fill', '#333')
      .text((d: any) => d.data.title.length > 20 ? d.data.title.substring(0, 20) + '...' : d.data.title);

    // Add node type indicators
    node.append('text')
      .attr('dy', -35)
      .attr('text-anchor', 'middle')
      .attr('font-size', 9)
      .attr('fill', '#666')
      .text((d: any) => d.data.type === 'question' ? 'QUESTION' : 'TREATMENT');

    // Add zoom behavior (but not drag)
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 2])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
  };

  onMount(() => {
    renderTree();
  });

  createEffect(() => {
    // Re-render when props change
    specialty();
    width();
    height();
    renderTree();
  });

  return (
    <div class="decision-tree-hierarchical">
      <div class="mb-4">
        <h3 class="text-lg font-semibold mb-2">Hierarchical Decision Tree</h3>
        <p class="text-sm text-gray-600">
          Specialty: {specialty()} | Flow: Top to Bottom | Green: Questions, Blue: Treatments
        </p>
      </div>
      <div class="border border-gray-200 rounded overflow-auto" style={{ "min-height": '600px' }}>
        <svg ref={svgRef} style={{ "min-width": '100%', "min-height": '600px' }}></svg>
      </div>
    </div>
  );
};
