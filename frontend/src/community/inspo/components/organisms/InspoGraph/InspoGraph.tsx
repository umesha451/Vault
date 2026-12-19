import { FC, useEffect, useMemo, useRef, useState } from "react";

import useTranslator from "~community/common/hooks/useTranslator";
import { GRAPH_DEFAULT_SIZE } from "~community/inspo/constants/inspoConstants";
import { GraphSize, InspoGraphNode } from "~community/inspo/types/InspoTypes";
import {
  HUB_KEY,
  computeGraphLayout
} from "~community/inspo/utils/graphLayout";

interface Props {
  nodes: InspoGraphNode[];
  /** Title of the article at the centre. */
  hubLabel: string;
  selectedPieceId: number | null;
  onOpenPiece: (pieceId: number) => void;
}

/**
 * Obsidian-style graph: the article as a larger hub, pieces as neutral grey dots, linked
 * pieces joined to the hub. Dots are real buttons over an SVG of lines, so the graph works
 * with a keyboard and a screen reader.
 */
const InspoGraph: FC<Props> = ({
  nodes,
  hubLabel,
  selectedPieceId,
  onOpenPiece
}) => {
  const translateText = useTranslator("inspoModule", "panel");
  const typeText = useTranslator("inspoModule", "types");
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<GraphSize>(GRAPH_DEFAULT_SIZE);
  const { width, height } = size;
  const layout = useMemo(
    () => computeGraphLayout(nodes, { width, height }),
    [nodes, width, height]
  );

  // Lay out in the box's real size, so labels keep apart when the panel is narrow or short.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = {
        width: Math.round(entry.contentRect.width),
        height: Math.round(entry.contentRect.height)
      };
      if (next.width === 0 || next.height === 0) return;
      setSize((current) =>
        current.width === next.width && current.height === next.height
          ? current
          : next
      );
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const hub = layout[HUB_KEY];

  return (
    <div
      ref={boxRef}
      role="group"
      aria-label={translateText(["graphLabel"], { title: hubLabel })}
      className="relative mx-2 mt-1.5 min-h-[260px] flex-[1_1_0] max-wide:h-[360px] max-wide:flex-none"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <g className="stroke-graph-edge" strokeWidth="1.2">
          {nodes
            .filter((node) => node.isLinked)
            .map((node) => (
              <line
                key={node.id}
                x1={hub.x}
                y1={hub.y}
                x2={layout[node.id].x}
                y2={layout[node.id].y}
                vectorEffect="non-scaling-stroke"
              />
            ))}
        </g>
      </svg>

      <div
        className="absolute flex w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-[5px] p-1 text-center text-label leading-[1.3] font-semibold text-text-strong"
        style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
      >
        <span aria-hidden="true" className="size-[22px] rounded-full bg-text" />
        <span className="line-clamp-2">{hubLabel}</span>
      </div>

      {nodes.map((node) => {
        const isSelected = node.id === selectedPieceId;
        const type = typeText([node.type]);
        return (
          <button
            key={node.id}
            type="button"
            onClick={() => onOpenPiece(node.id)}
            aria-label={translateText(
              [node.isLinked ? "nodeLabelLinked" : "nodeLabel"],
              { type, title: node.title }
            )}
            {...(isSelected && { "aria-current": "true" as const })}
            className="group absolute flex w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-[5px] border-none bg-transparent p-1 text-center text-label leading-[1.3] text-node-label hover:text-text-strong"
            style={{
              left: `${layout[node.id].x}%`,
              top: `${layout[node.id].y}%`
            }}
          >
            <span
              aria-hidden="true"
              className={[
                "size-3 rounded-full bg-node group-hover:bg-node-hover",
                isSelected
                  ? "shadow-[0_0_0_3px_var(--color-panel),0_0_0_5px_var(--color-accent)]"
                  : ""
              ].join(" ")}
            />
            <span className="line-clamp-2">{node.title}</span>
          </button>
        );
      })}
    </div>
  );
};

export default InspoGraph;
