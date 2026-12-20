import { FC } from "react";

import { useGetArticle } from "~community/article/api/ArticleApi";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import useTranslator from "~community/common/hooks/useTranslator";
import InspoPanel from "~community/inspo/components/organisms/InspoPanel/InspoPanel";
import { InspoContext } from "~community/workspace/hooks/useInspoContext";
import useOpenPiece from "~community/workspace/hooks/useOpenPiece";

interface Props {
  context: InspoContext;
}

/** Connects the Inspo panel to the workspace: hub title and opening pieces as tabs. */
const SidePanelInspoView: FC<Props> = ({ context }) => {
  const articleText = useTranslator("articleModule");
  const { data: article } = useGetArticle(context.articleId);
  const openPiece = useOpenPiece();

  if (!article) return null;

  return (
    <InspoPanel
      projectId={context.projectId}
      articleId={context.articleId}
      hubLabel={getArticleDisplayTitle(
        article.title,
        articleText(["untitled"])
      )}
      selectedPieceId={context.selectedPieceId}
      onOpenPiece={(pieceId) =>
        openPiece(pieceId, context.projectId, context.articleId)
      }
    />
  );
};

export default SidePanelInspoView;
