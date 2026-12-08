import { FC, useMemo } from "react";

import useTranslator from "~community/common/hooks/useTranslator";
import { InspoGraphNode } from "~community/inspo/types/InspoTypes";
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
  const layout = useMemo(() => computeGraphLayout(nodes), [nodes]);
  const hub = layout[HUB_KEY];

  return (
    <div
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
