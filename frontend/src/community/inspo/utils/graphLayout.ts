import {
  SimulationLinkDatum,
  SimulationNodeDatum,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation
} from "d3-force";

import {
  GRAPH_COLLIDE_RADIUS,
  GRAPH_LAYOUT_TICKS,
  GRAPH_LINK_DISTANCE,
  GRAPH_MARGIN_PERCENT,
  GRAPH_REPULSION
} from "~community/inspo/constants/inspoConstants";
import {
  GraphPosition,
  InspoGraphNode
} from "~community/inspo/types/InspoTypes";

interface LayoutNode extends SimulationNodeDatum {
  key: string;
}

export const HUB_KEY = "hub";

/**
 * Lays the graph out once with a force simulation: the article hub sits in the middle,
 * linked pieces are pulled towards it, everything repels. Deterministic (d3 seeds its
 * start positions), so the graph does not jump between renders. Returns positions in
 * percent of the box, keyed by piece id and HUB_KEY.
 */
export const computeGraphLayout = (
  nodes: InspoGraphNode[]
): Record<string, GraphPosition> => {
  const layoutNodes: LayoutNode[] = [
    { key: HUB_KEY, fx: 0, fy: 0 },
    ...nodes.map((node) => ({ key: String(node.id) }))
  ];
  const links: SimulationLinkDatum<LayoutNode>[] = nodes
    .filter((node) => node.isLinked)
    .map((node) => ({ source: HUB_KEY, target: String(node.id) }));

  forceSimulation(layoutNodes)
    .force(
      "link",
      forceLink<LayoutNode, SimulationLinkDatum<LayoutNode>>(links)
        .id((node) => node.key)
        .distance(GRAPH_LINK_DISTANCE)
    )
    .force("charge", forceManyBody().strength(GRAPH_REPULSION))
    .force("collide", forceCollide(GRAPH_COLLIDE_RADIUS))
    .stop()
    .tick(GRAPH_LAYOUT_TICKS);

  // Scale symmetrically around the hub so it stays centred.
  const extent = Math.max(
    1,
    ...layoutNodes.map((node) =>
      Math.max(Math.abs(node.x as number), Math.abs(node.y as number))
    )
  );
  const span = 50 - GRAPH_MARGIN_PERCENT;

  return Object.fromEntries(
    layoutNodes.map((node) => [
      node.key,
      {
        x: 50 + ((node.x as number) / extent) * span,
        y: 50 + ((node.y as number) / extent) * span
      }
    ])
  );
};
