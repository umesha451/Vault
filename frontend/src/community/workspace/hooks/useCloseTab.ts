import { useCallback } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { articleQueryKeys } from "~community/article/api/utils/QueryKeys";
import { Article } from "~community/article/types/ArticleTypes";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import { ToastType } from "~community/common/enums/ToastType";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { getTabKey } from "~community/workspace/store/slices/tabsSlice";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/** Closes a tab and offers Undo, which reopens it in its original position. */
const useCloseTab = (): ((key: string) => void) => {
  const translateText = useTranslator("workspaceModule", "editor");
  const commonText = useTranslator("commonModule", "toast");
  const articleText = useTranslator("articleModule");
  const queryClient = useQueryClient();
  const { setToastMessage } = useToast();
  const tabs = useWorkspaceStore((state) => state.tabs);
  const closeTab = useWorkspaceStore((state) => state.closeTab);
  const reopenLastClosedTab = useWorkspaceStore(
    (state) => state.reopenLastClosedTab
  );

  return useCallback(
    (key) => {
      const tab = tabs.find((item) => getTabKey(item) === key);
      if (!tab) return;

      const article = queryClient.getQueryData<Article>(
        articleQueryKeys.DETAIL(tab.id)
      );

      closeTab(key);
      setToastMessage({
        toastType: ToastType.INFO,
        title: article
          ? translateText(["closedToast"], {
              title: getArticleDisplayTitle(
                article.title,
                articleText(["untitled"])
              )
            })
          : translateText(["closedToastNoTitle"]),
        actionLabel: commonText(["undo"]),
        onAction: reopenLastClosedTab
      });
    },
    [
      tabs,
      queryClient,
      closeTab,
      reopenLastClosedTab,
      setToastMessage,
      translateText,
      commonText,
      articleText
    ]
  );
};

export default useCloseTab;
