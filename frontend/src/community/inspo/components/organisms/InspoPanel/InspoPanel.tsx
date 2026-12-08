import { FC, useState } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import { useGetInspoGraph } from "~community/inspo/api/InspoApi";
import AddInspoDialog from "~community/inspo/components/organisms/AddInspoDialog/AddInspoDialog";
import InspoGraph from "~community/inspo/components/organisms/InspoGraph/InspoGraph";

interface Props {
  projectId: number;
  /** The article at the centre of the graph. */
  articleId: number;
  hubLabel: string;
  selectedPieceId: number | null;
  onOpenPiece: (pieceId: number) => void;
}

/** Inspo view of the side panel: "+ Add to Inspo" above the graph. */
const InspoPanel: FC<Props> = ({
  projectId,
  articleId,
  hubLabel,
  selectedPieceId,
  onOpenPiece
}) => {
  const translateText = useTranslator("inspoModule", "panel");
  const [isAdding, setIsAdding] = useState(false);
  const { data: graph } = useGetInspoGraph({ projectId, articleId });

  return (
    <div className="flex min-h-0 flex-[1_1_0] flex-col max-wide:flex-auto">
      <div className="flex gap-2 px-3 pt-3">
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-dashed border-dashed-border bg-transparent text-label text-accent-text hover:border-accent"
        >
          <Icon name={IconName.PLUS} size={15} strokeWidth={2} />
          {translateText(["add"])}
        </button>
      </div>

      {graph && graph.nodes.length === 0 && (
        <p className="m-0 flex flex-1 items-center justify-center p-6 text-center text-label text-text-faint">
          {translateText(["empty"])}
        </p>
      )}
      {graph && graph.nodes.length > 0 && (
        <>
          <InspoGraph
            nodes={graph.nodes}
            hubLabel={hubLabel}
            selectedPieceId={selectedPieceId}
            onOpenPiece={onOpenPiece}
          />
          <p className="mx-4 mt-1 mb-3 text-center text-caption text-text-faint">
            {translateText(["hint"])}
          </p>
        </>
      )}

      <AddInspoDialog
        isOpen={isAdding}
        projectId={projectId}
        articleId={articleId}
        onClose={() => setIsAdding(false)}
      />
    </div>
  );
};

export default InspoPanel;
