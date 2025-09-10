import { createFileRoute } from '@tanstack/solid-router'
import { onMount, createSignal } from 'solid-js';
import * as d3 from 'd3';
import { getSpecialtyNodes } from '../data/decisionNodes';
import type { DecisionNode } from '../data/decisionTreeTypes';

export const Route = createFileRoute('/tree2')({
  component: RouteComponent,
})

type TreeNode = {
  id: string
  name: string
  children?: TreeNode[]
  data?: DecisionNode
}

function RouteComponent() {
  const [currentNode, setCurrentNode] = createSignal<DecisionNode | null>(null);

  // Convert decisionNodes to tree structure
  const buildTreeFromNodes = (nodes: DecisionNode[]): TreeNode => {
    const nodeMap = new Map<string, TreeNode>();
    const rootNode = nodes.find(node => node.id === 'endo-initial');

    if (!rootNode) return { id: 'root', name: 'No data available' };

    const buildNode = (node: DecisionNode): TreeNode => {
      if (nodeMap.has(node.id)) return nodeMap.get(node.id)!;

      const treeNode: TreeNode = {
        id: node.id,
        name: node.title,
        data: node
      };

      nodeMap.set(node.id, treeNode);

      if (node.type === 'question') {
        treeNode.children = node.options.map(option => {
          const childNode = nodes.find(n => n.id === option.nextNodeId);
          return childNode ? buildNode(childNode) : {
            id: option.nextNodeId,
            name: option.label
          };
        });
      }

      return treeNode;
    };

    return buildNode(rootNode);
  };

  onMount(() => {
    const endoNodes = getSpecialtyNodes('endodontics');
    const data = buildTreeFromNodes(endoNodes);

    // Tree layout configuration
    const width = 800
    const dx = 180   // increased horizontal spacing
    const dy = 120   // increased vertical spacing
    const rectWidth = 150  // slightly wider rectangles
    const rectHeight = 60  // slightly taller rectangles

    // Create hierarchy and set initial positions
    const root = d3.hierarchy(data)
      ; (root as any).x0 = 0
      ; (root as any).y0 = 0
    root.children?.forEach(collapse) // collapse all initially except root

    // Tree layout generator
    const treeLayout = d3.tree<any>().nodeSize([dx, dy])

    // Calculate reasonable height based on tree depth
    const maxHeight = Math.min(dx * (root.height + 2), 1200) // Cap at 1200px max height
    const viewBoxHeight = Math.max(maxHeight, 600) // Minimum 600px height

    // SVG setup with fixed viewBox and zoom behavior
    const svg = d3
      .select("#tree-container")
      .append("svg")
      .attr("viewBox", [-width / 2, -40, width, viewBoxHeight])
      .style("font", "12px sans-serif")
      .style("user-select", "none")

    // Add zoom behavior with reasonable limits and smooth transitions
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3]) // Limit zoom between 50% and 300%
      .translateExtent([[-width * 2, -viewBoxHeight], [width * 2, viewBoxHeight * 2]]) // More generous pan area
      .wheelDelta((event) => -event.deltaY * (event.deltaMode ? 120 : 1) / 500) // Smoother wheel zoom
      .on("zoom", (event) => {
        g.attr("transform", event.transform)
      })

    svg.call(zoom)

    // Add zoom controls
    const zoomControls = d3.select("#tree-container")
      .append("div")
      .attr("class", "zoom-controls")
      .style("position", "absolute")
      .style("top", "10px")
      .style("right", "10px")
      .style("z-index", "10")

    zoomControls.append("button")
      .text("Zoom In")
      .style("display", "block")
      .style("margin-bottom", "5px")
      .style("padding", "5px 10px")
      .style("background", "#2196f3")
      .style("color", "white")
      .style("border", "none")
      .style("border-radius", "4px")
      .style("cursor", "pointer")
      .on("click", () => {
        svg.transition().call(zoom.scaleBy, 1.2)
      })

    zoomControls.append("button")
      .text("Zoom Out")
      .style("display", "block")
      .style("margin-bottom", "5px")
      .style("padding", "5px 10px")
      .style("background", "#2196f3")
      .style("color", "white")
      .style("border", "none")
      .style("border-radius", "4px")
      .style("cursor", "pointer")
      .on("click", () => {
        svg.transition().call(zoom.scaleBy, 0.8)
      })

    zoomControls.append("button")
      .text("Reset")
      .style("display", "block")
      .style("padding", "5px 10px")
      .style("background", "#666")
      .style("color", "white")
      .style("border", "none")
      .style("border-radius", "4px")
      .style("cursor", "pointer")
      .on("click", () => {
        // Reset to initial zoom and center
        const initialTransform = d3.zoomIdentity
          .translate(0, 50) // Center the tree with slight offset
          .scale(1.5) // Initial zoom level
        svg.transition().duration(750).call(zoom.transform, initialTransform)
      })

    // Create a group for all tree elements that will be zoomed
    const g = svg.append("g")
      .attr("class", "tree-group")

    // Groups for links and nodes (inside the zoomable group)
    const gLink = g.append("g")
      .attr("fill", "none")
      .attr("stroke", "#6c757d")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 1.5)

    const gNode = g.append("g")
      .attr("cursor", "pointer")
      .attr("stroke-linejoin", "round")
      .attr("stroke-width", 2)

    // Link generator for paths
    const linkGenerator = d3.linkVertical<any, any>().x(d => d.x).y(d => d.y)

    // Add tooltip div
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "tree-tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background", "rgba(0, 0, 0, 0.8)")
      .style("color", "white")
      .style("padding", "8px 12px")
      .style("border-radius", "4px")
      .style("font-size", "12px")
      .style("pointer-events", "none")
      .style("z-index", "1000")
      .style("max-width", "200px")
      .style("word-wrap", "break-word")

    // Set initial zoom and center the tree
    const initialTransform = d3.zoomIdentity
      .translate(0, 50) // Center the tree with slight vertical offset
      .scale(1.5) // Initial zoom level (150%)

    // Apply initial transform
    svg.call(zoom.transform, initialTransform)

    update(root)

    /**
     * Updates the tree visualization with transitions.
     * @param source The source node for the transition.
     */
    function update(source: any) {
      treeLayout(root)

      const nodes = root.descendants()
      const links = root.links()

      // ---- NODES ----
      const node = gNode.selectAll("g").data(nodes, (_d, i) => i)

      const nodeEnter = node
        .enter()
        .append("g")
        .attr("transform", (_d: any) => `translate(${(source as any).x0},${(source as any).y0})`)
        .on("click", (_, d: any) => {
          // Focus node without toggling expand/collapse
          if (d.data) {
            setCurrentNode(d.data);
          }
        })
        .on("mouseenter", function(event, d: any) {
          const fullText = d.data.name
          const truncatedText = truncateText(fullText, rectWidth - 20)

          // Only show tooltip if text is truncated
          if (fullText !== truncatedText) {
            tooltip
              .style("visibility", "visible")
              .text(fullText)
              .style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 10) + "px")
          }
        })
        .on("mousemove", function(event) {
          tooltip
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 10) + "px")
        })
        .on("mouseleave", function() {
          tooltip.style("visibility", "hidden")
        })

      // Add rectangles
      nodeEnter
        .append("rect")
        .attr("x", -rectWidth / 2)
        .attr("y", -rectHeight / 2)
        .attr("width", rectWidth)
        .attr("height", rectHeight)
        .attr("fill", (d: any) => d._children ? "#e3f2fd" : "#f8f9fa")
        .attr("stroke", (d: any) => d._children ? "#2196f3" : "#6c757d")
        .attr("stroke-width", (d: any) => d._children ? 2 : 1)
        .attr("rx", 8)
        .attr("ry", 8)

      // Add text with truncation
      nodeEnter
        .append("text")
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", "#333")
        .text((d: any) => truncateText(d.data.name, rectWidth - 20))

      // Add expand/collapse indicator only for nodes with children
      nodeEnter.filter((d: any) => d.children || d._children)
        .append("circle")
        .attr("cx", rectWidth / 2 - 15)
        .attr("cy", -rectHeight / 2 + 15)
        .attr("r", 10)
        .attr("fill", (d: any) => d._children ? "#2196f3" : "#f8f9fa")
        .attr("stroke", (d: any) => d._children ? "#2196f3" : "#6c757d")
        .attr("stroke-width", 1)
        .style("cursor", "pointer")
        .on("click", (event: any, d: any) => {
          event.stopPropagation(); // Prevent node click
          if (d.children) {
            d._children = d.children   // save current children
            d.children = null          // collapse
          } else {
            d.children = d._children   // restore saved children
            d._children = null
          }
          update(d)
        })

      nodeEnter.filter((d: any) => d.children || d._children)
        .append("text")
        .attr("x", rectWidth / 2 - 15)
        .attr("y", -rectHeight / 2 + 15)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("fill", (d: any) => d._children ? "white" : "#666")
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .style("pointer-events", "none")
        .text((d: any) => d._children ? "+" : d.children ? "−" : "+")

      const nodeUpdate = nodeEnter.merge(node as any)

      nodeUpdate
        .transition()
        .duration(400)
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`)

      // Update rectangle fill based on collapsed state
      nodeUpdate.select("rect")
        .attr("fill", (d: any) => d._children ? "#e3f2fd" : "#f8f9fa")
        .attr("stroke", (d: any) => d._children ? "#2196f3" : "#6c757d")
        .attr("stroke-width", (d: any) => d._children ? 2 : 1)

      // Update expand/collapse indicator only for nodes with children
      nodeUpdate.filter((d: any) => d.children || d._children).select("circle")
        .attr("cx", rectWidth / 2 - 15)
        .attr("cy", -rectHeight / 2 + 15)
        .attr("fill", (d: any) => d._children ? "#2196f3" : "#f8f9fa")
        .attr("stroke", (d: any) => d._children ? "#2196f3" : "#6c757d")
        .style("cursor", "pointer")
        .on("click", (event: any, d: any) => {
          event.stopPropagation(); // Prevent node click
          if (d.children) {
            d._children = d.children   // save current children
            d.children = null          // collapse
          } else {
            d.children = d._children   // restore saved children
            d._children = null
          }
          update(d)
        })

      nodeUpdate.filter((d: any) => d.children || d._children).selectAll("text").filter(function() {
        return d3.select(this).attr("font-size") === "12px"
      })
        .attr("fill", (d: any) => d._children ? "white" : "#666")
        .style("pointer-events", "none")
        .text((d: any) => d._children ? "+" : d.children ? "−" : "+")

      const nodeExit = node.exit()
        .transition()
        .duration(400)
        .attr("transform", (_d: any) => `translate(${source.x},${source.y})`)
        .remove()

      nodeExit.select("rect").attr("fill-opacity", 1e-6)
      nodeExit.select("text").attr("fill-opacity", 1e-6)

      // ---- LINKS ----
      const link = gLink.selectAll("path").data(links, (_d, i) => i)

      const linkEnter = link.enter().append("path").attr("d", (_d: any) => {
        const o = { x: (source as any).x0, y: (source as any).y0 }
        return linkGenerator({ source: o, target: o })
      })

        ; (link as any).merge(linkEnter)
          .transition()
          .duration(400)
          .attr("d", linkGenerator)

      link.exit()
        .transition()
        .duration(400)
        .attr("d", (_d: any) => {
          const o = { x: source.x, y: source.y }
          return linkGenerator({ source: o, target: o })
        })
        .remove()

      // save old positions for transitions
      nodes.forEach((d: any) => {
        ; (d as any).x0 = d.x
          ; (d as any).y0 = d.y
      })
    }

    /**
     * Recursively collapses all children of a node.
     * @param d The node to collapse.
     */
    function collapse(d: any) {
      if (d.children) {
        d._children = d.children
        d._children.forEach(collapse)
        d.children = null
      }
    }

    /**
     * Truncates text to fit within the specified width
     * @param text The text to truncate
     * @param maxWidth Maximum width in pixels
     * @returns Truncated text with ellipsis if needed
     */
    function truncateText(text: string, maxWidth: number): string {
      // Create a temporary text element to measure width
      const tempText = svg.append("text")
        .style("font", "12px sans-serif")
        .text(text)

      const textWidth = (tempText.node() as SVGTextContentElement).getComputedTextLength()
      tempText.remove()

      if (textWidth <= maxWidth) {
        return text
      }

      // Binary search to find the optimal truncation point
      let left = 0
      let right = text.length
      let result = text

      while (left < right) {
        const mid = Math.floor((left + right + 1) / 2)
        const truncated = text.substring(0, mid) + "..."

        const testText = svg.append("text")
          .style("font", "12px sans-serif")
          .text(truncated)

        const width = (testText.node() as SVGTextContentElement).getComputedTextLength()
        testText.remove()

        if (width <= maxWidth) {
          result = truncated
          left = mid
        } else {
          right = mid - 1
        }
      }

      return result
    }

    // Cleanup function
    return () => {
      tooltip.remove()
      d3.select(".zoom-controls").remove()
    }
  })

  return (
    <div style="display: flex; width: 100%; height: 600px; position: relative;">
      <div id="tree-container" style="flex: 1; height: 100%; position: relative; overflow: hidden;">
        <style>
          {`
            .zoom-controls button:hover {
              opacity: 0.8;
            }
            .zoom-controls button:active {
              transform: scale(0.95);
            }
            #tree-container svg {
              width: 100%;
              height: 100%;
              max-height: 600px;
            }
          `}
        </style>
      </div>
      <div id="sidebar" style="width: 300px; padding: 20px; border-left: 1px solid #ccc; overflow-y: auto;">
        <h3>Node Information</h3>
        {currentNode() ? (
          <div>
            <h4>{currentNode()?.title}</h4>
            <p><strong>Type:</strong> {currentNode()?.type}</p>
            {currentNode()?.type === 'question' && (
              <div>
                <p><strong>Question:</strong> {(currentNode() as any)?.question}</p>
                <p><strong>Options:</strong></p>
                <ul>
                  {(currentNode() as any)?.options?.map((option: any) => (
                    <li>{option.label}</li>
                  ))}
                </ul>
              </div>
            )}
            {currentNode()?.type === 'recommendation' && (
              <div>
                <p><strong>Recommendation:</strong> {(currentNode() as any)?.recommendation?.name}</p>
                <p><strong>Description:</strong> {(currentNode() as any)?.recommendation?.description}</p>
                <p><strong>Procedure:</strong></p>
                <ul>
                  {(currentNode() as any)?.recommendation?.procedure?.map((step: string) => (
                    <li>{step}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p>Click on a node to view details</p>
        )}
      </div>
    </div>
  )
}
