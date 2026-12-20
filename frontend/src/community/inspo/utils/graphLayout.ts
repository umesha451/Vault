import {
  SimulationLinkDatum,
  SimulationNodeDatum,
  forceLink,
  forceManyBody,
  forceSimulation
} from "d3-force";

import {
  GRAPH_EDGE_GAP,
  GRAPH_HUB_LABEL_HEIGHT,
  GRAPH_LABEL_GAP,
  GRAPH_LABEL_HEIGHT,
  GRAPH_LABEL_WIDTH,
  GRAPH_LAYOUT_TICKS,
  GRAPH_LINK_DISTANCE,
  GRAPH_REPULSION,
  GRAPH_SEPARATION_PASSES
} from "~community/inspo/constants/inspoConstants";
import {
  GraphPosition,
  GraphSize,
  InspoGraphNode
} from "~community/inspo/types/InspoTypes";

interface LayoutNode extends SimulationNodeDatum {
  key: string;
  /** Height of the dot + label block in px (the width is GRAPH_LABEL_WIDTH for all). */
  height: number;
}

/** d3 has given every node a position by the time these helpers run. */
const positionOf = (node: LayoutNode): GraphPosition => ({
  x: node.x as number,
  y: node.y as number
});

export const HUB_KEY = "hub";

/** Keeps every label block inside the box (coordinates are relative to its centre). */
const clampToBox = (nodes: LayoutNode[], box: GraphSize): void => {
  const maxX = Math.max(
    0,
    box.width / 2 - GRAPH_LABEL_WIDTH / 2 - GRAPH_EDGE_GAP
  );
  nodes.forEach((node) => {
    const maxY = Math.max(0, box.height / 2 - node.height / 2 - GRAPH_EDGE_GAP);
    const { x, y } = positionOf(node);
    node.x = Math.min(maxX, Math.max(-maxX, x));
    node.y = Math.min(maxY, Math.max(-maxY, y));
  });
};

/**
 * Pushes apart label blocks that overlap, along the axis that needs the smaller move.
 * The hub stays put; two pieces share the move.
 */
const separateLabels = (nodes: LayoutNode[]): void => {
  nodes.forEach((a, i) => {
    nodes.slice(i + 1).forEach((b) => {
      const pa = positionOf(a);
      const pb = positionOf(b);
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const overlapX = GRAPH_LABEL_WIDTH + GRAPH_LABEL_GAP - Math.abs(dx);
      const overlapY =
        (a.height + b.height) / 2 + GRAPH_LABEL_GAP - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) return;
      // The hub stays put: the other label takes the whole move.
      let shareA = 0.5;
      if (a.key === HUB_KEY) shareA = 0;
      if (b.key === HUB_KEY) shareA = 1;
      const shareB = 1 - shareA;
      // Labels at the same spot are pushed apart in alternating directions.
      const fallbackDirection = i % 2 === 0 ? 1 : -1;
      if (overlapX < overlapY) {
        const direction = dx === 0 ? fallbackDirection : Math.sign(dx);
        a.x = pa.x - direction * overlapX * shareA;
        b.x = pb.x + direction * overlapX * shareB;
      } else {
        const direction = dy === 0 ? 1 : Math.sign(dy);
        a.y = pa.y - direction * overlapY * shareA;
        b.y = pb.y + direction * overlapY * shareB;
      }
    });
  });
};

/**
 * Lays the graph out in the real box size, so labels never sit on top of each other: the
 * article hub stays in the middle, linked pieces are pulled towards it, everything repels,
 * and label blocks (dot + up to two lines of title) are kept apart and inside the box.
 * Deterministic (d3 seeds its start positions), so the graph does not jump between renders.
 * Returns positions in percent of the box, keyed by piece id and HUB_KEY.
 */
export const computeGraphLayout = (
  nodes: InspoGraphNode[],
  box: GraphSize
): Record<string, GraphPosition> => {
  const layoutNodes: LayoutNode[] = [
    { key: HUB_KEY, height: GRAPH_HUB_LABEL_HEIGHT, fx: 0, fy: 0 },
    ...nodes.map((node) => ({
      key: String(node.id),
      height: GRAPH_LABEL_HEIGHT
    }))
  ];
  const links: SimulationLinkDatum<LayoutNode>[] = nodes
    .filter((node) => node.isLinked)
    .map((node) => ({ source: HUB_KEY, target: String(node.id) }));

  const simulation = forceSimulation(layoutNodes)
    .force(
      "link",
      forceLink<LayoutNode, SimulationLinkDatum<LayoutNode>>(links)
        .id((node) => node.key)
        .distance(GRAPH_LINK_DISTANCE)
    )
    .force("charge", forceManyBody().strength(GRAPH_REPULSION))
    .stop();

  for (let tick = 0; tick < GRAPH_LAYOUT_TICKS; tick += 1) {
    simulation.tick();
    separateLabels(layoutNodes);
    clampToBox(layoutNodes, box);
  }
  // Settle: forces off, only keep labels apart and inside the box.
  for (let pass = 0; pass < GRAPH_SEPARATION_PASSES; pass += 1) {
    separateLabels(layoutNodes);
    clampToBox(layoutNodes, box);
  }

  return Object.fromEntries(
    layoutNodes.map((node) => {
      const { x, y } = positionOf(node);
      return [
        node.key,
        {
          x: ((box.width / 2 + x) / box.width) * 100,
          y: ((box.height / 2 + y) / box.height) * 100
        }
      ];
    })
  );
};
