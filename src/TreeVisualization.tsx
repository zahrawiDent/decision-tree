import { createEffect, onMount, onCleanup } from 'solid-js';
import * as d3 from 'd3';
import type { TreeNode } from './types';

// Extend D3 HierarchyNode to include custom properties
interface ExtendedHierarchyNode extends d3.HierarchyNode<TreeNode> {
  x0?: number;
  y0?: number;
  _children?: ExtendedHierarchyNode[];
}

interface TreeVisualizationProps {
  data: TreeNode;
  onNodeClick: (node: TreeNode) => void;
  selectedNodeId?: string;
}

export default function TreeVisualization(props: TreeVisualizationProps) {
  let svgRef: SVGSVGElement | undefined;
  let containerRef: HTMLDivElement | undefined;

  const margin = { top: 40, right: 200, bottom: 40, left: 200 };
  const width = 2000 - margin.right - margin.left; // Wider for horizontal scrolling
  const height = 800 - margin.top - margin.bottom; // Fixed height to fit container

  let svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  let g: d3.Selection<SVGGElement, unknown, null, undefined>;
  let tree: d3.TreeLayout<TreeNode>;
  let root: ExtendedHierarchyNode;

  onMount(() => {
    if (!svgRef) return;

    // Create SVG
    svg = d3.select(svgRef)
      .attr('width', width + margin.right + margin.left)
      .attr('height', height + margin.top + margin.bottom);

    g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create tree layout (vertical)
    tree = d3.tree<TreeNode>()
      .size([width, height])
      .nodeSize([200, 120]); // [horizontal spacing, vertical spacing]

    // Initial render
    updateTree();
  });

  createEffect(() => {
    if (svg) {
      updateTree();
    }
  });

  function updateTree() {
    if (!g || !props.data) return;

    // Clear previous content
    g.selectAll('*').remove();

    // Create hierarchy
    root = d3.hierarchy(props.data, d => d.children) as ExtendedHierarchyNode;
    root.x0 = width / 2;
    root.y0 = 0;

    // Compute the tree layout
    tree(root);

    // Update the nodes
    const node = g.selectAll<SVGGElement, ExtendedHierarchyNode>('.node')
      .data(root.descendants(), (d) => d.data.id);

    const nodeEnter = node.enter().append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x0 || 0},${d.y0 || 0})`)
      .on('click', (_, d) => {
        props.onNodeClick(d.data);
        toggleChildren(d);
        updateTree();
      });

    // Add circles for nodes with slight transition
    nodeEnter.append('circle')
      .attr('r', 1e-6)
      .style('fill', d => d.data.type === 'outcome' ? '#10b981' : '#3b82f6')
      .style('stroke', d => d.data.id === props.selectedNodeId ? '#ef4444' : '#374151')
      .style('stroke-width', d => d.data.id === props.selectedNodeId ? 4 : 2)
      .style('cursor', 'pointer')
      .transition()
      .duration(300)
      .attr('r', 15);

    // Add labels with slight transition
    nodeEnter.append('text')
      .attr('dy', d => d.children ? -25 : 25) // Position above/below for vertical layout
      .attr('x', 0)
      .attr('text-anchor', 'middle')
      .text(d => d.data.name.length > 25 ? d.data.name.substring(0, 22) + '...' : d.data.name)
      .style('fill-opacity', 1e-6)
      .style('font-size', '14px') // Slightly larger font
      .style('font-family', 'system-ui, sans-serif')
      .style('pointer-events', 'none')
      .transition()
      .duration(300)
      .style('fill-opacity', 1);

    // Update nodes to their new position (no transitions)
    const nodeUpdate = nodeEnter.merge(node);

    nodeUpdate
      .attr('transform', d => `translate(${d.x},${d.y})`);

    nodeUpdate.select('circle')
      .attr('r', 15) // Increased radius for larger nodes
      .style('fill', d => d.data.type === 'outcome' ? '#10b981' : '#3b82f6')
      .style('stroke', d => d.data.id === props.selectedNodeId ? '#ef4444' : '#374151')
      .style('stroke-width', d => d.data.id === props.selectedNodeId ? 4 : 2);

    nodeUpdate.select('text')
      .style('fill-opacity', 1);

    // Remove exiting nodes immediately
    const nodeExit = node.exit()
      .remove();

    nodeExit.select('circle')
      .attr('r', 1e-6);

    nodeExit.select('text')
      .style('fill-opacity', 1e-6);

    // Update the links
    const link = g.selectAll<SVGPathElement, d3.HierarchyLink<TreeNode>>('.link')
      .data(root.links(), d => d.target.data.id);

    // Enter any new links with slight transition
    const linkEnter = link.enter().insert('path', 'g')
      .attr('class', 'link')
      .attr('d', d => {
        const o = { x: d.source.x, y: d.source.y };
        return diagonal(o, o);
      })
      .style('fill', 'none')
      .style('stroke', '#cbd5e1')
      .style('stroke-width', '2px')
      .style('stroke-opacity', 1e-6);

    linkEnter.transition()
      .duration(300)
      .style('stroke-opacity', 1)
      .attr('d', d => diagonal(d.source, d.target));

    // Update links to their new position (no transitions)
    linkEnter.merge(link)
      .attr('d', d => diagonal(d.source, d.target));

    // Remove exiting links immediately
    link.exit()
      .remove();

    // Stash the old positions for transition
    root.eachBefore(d => {
      d.x0 = d.x;
      d.y0 = d.y;
    });
  }

  function toggleChildren(d: ExtendedHierarchyNode) {
    if (d.children) {
      d._children = d.children;
      d.children = undefined;
    } else if (d._children) {
      d.children = d._children;
      d._children = undefined;
    }
  }

  function diagonal(s: any, d: any) {
    return `M ${s.x} ${s.y}
            C ${s.x} ${(s.y + d.y) / 2},
              ${d.x} ${(s.y + d.y) / 2},
              ${d.x} ${d.y}`;
  }

  onCleanup(() => {
    if (svg) {
      svg.selectAll('*').remove();
    }
  });

  return (
    <div ref={containerRef} class="w-full overflow-x-auto overflow-y-hidden border rounded" style="height: fit-content;">
      <svg ref={svgRef} class="h-auto" style={`width: ${width + margin.right + margin.left}px; height: ${height + margin.top + margin.bottom}px;`}></svg>
    </div>
  );
}