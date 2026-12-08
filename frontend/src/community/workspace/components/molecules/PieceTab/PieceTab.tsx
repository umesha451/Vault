import { FC, KeyboardEvent } from "react";

import { useGetInspoPiece } from "~community/inspo/api/InspoApi";
import EditorTab from "~community/workspace/components/molecules/EditorTab/EditorTab";

interface Props {
  pieceId: number;
  isActive: boolean;
  onActivate: () => void;
  onClose: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  tabRef: (element: HTMLButtonElement | null) => void;
}

const PieceTab: FC<Props> = ({ pieceId, ...tabProps }) => {
  const { data: piece } = useGetInspoPiece(pieceId);

  return <EditorTab title={piece ? piece.title : null} {...tabProps} />;
};

export default PieceTab;
