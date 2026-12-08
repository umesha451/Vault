import { QueryClient } from "@tanstack/react-query";

import { articleQueryKeys } from "~community/article/api/utils/QueryKeys";
import { Article } from "~community/article/types/ArticleTypes";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import { inspoQueryKeys } from "~community/inspo/api/utils/QueryKeys";
import { InspoPiece } from "~community/inspo/types/InspoTypes";
import { TabKind } from "~community/workspace/enums/TabKind";
import { WorkspaceTab } from "~community/workspace/store/slices/tabsSlice";

/**
 * A tab's title from the query cache, or null when its item was never loaded. Used where a
 * hook cannot run: the close toast and the "Reopen" button.
 */
export const getCachedTabTitle = (
  queryClient: QueryClient,
  tab: WorkspaceTab,
  untitledLabel: string
): string | null => {
  if (tab.kind === TabKind.PIECE) {
    const piece = queryClient.getQueryData<InspoPiece>(
      inspoQueryKeys.PIECE(tab.id)
    );
    return piece ? piece.title : null;
  }
  const article = queryClient.getQueryData<Article>(
    articleQueryKeys.DETAIL(tab.id)
  );
  return article ? getArticleDisplayTitle(article.title, untitledLabel) : null;
};
