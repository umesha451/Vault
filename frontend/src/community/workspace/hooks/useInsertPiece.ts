import { useCallback } from "react";

import { useArticleStore } from "~community/article/store/articleStore";
import { ToastType } from "~community/common/enums/ToastType";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { useCreateInspoLink } from "~community/inspo/api/InspoApi";
import { InspoPiece } from "~community/inspo/types/InspoTypes";
import { buildInsertContent } from "~community/inspo/utils/inspoUtils";
import useOpenArticle from "~community/workspace/hooks/useOpenArticle";

/**
 * "Insert into article": queues the piece's content for the article's editor, switches to
 * the article, and links the piece so it joins the article's graph.
 */
const useInsertPiece = (): ((piece: InspoPiece, articleId: number) => void) => {
  const translateText = useTranslator("inspoModule", "piece");
  const queueInsert = useArticleStore((state) => state.queueInsert);
  const openArticle = useOpenArticle();
  const showErrorToast = useApiErrorToast();
  const { setToastMessage } = useToast();
  const { mutate: createLink } = useCreateInspoLink(() => {}, showErrorToast);

  return useCallback(
    (piece, articleId) => {
      queueInsert(articleId, buildInsertContent(piece));
      openArticle(articleId, piece.projectId);
      createLink({ articleId, pieceId: piece.id });
      setToastMessage({
        toastType: ToastType.SUCCESS,
        title: translateText(["inserted"])
      });
    },
    [queueInsert, openArticle, createLink, setToastMessage, translateText]
  );
};

export default useInsertPiece;
