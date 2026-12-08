import { FC } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { articleQueryKeys } from "~community/article/api/utils/QueryKeys";
import { Article } from "~community/article/types/ArticleTypes";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import useTranslator from "~community/common/hooks/useTranslator";
import { useGetProjectTree } from "~community/project/api/ProjectApi";
import useNewArticle from "~community/workspace/hooks/useNewArticle";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

/** Shown when no tab is open: New article, and Reopen for the last closed tab. */
const EditorEmptyState: FC = () => {
  const translateText = useTranslator("workspaceModule", "editor");
  const articleText = useTranslator("articleModule");
  const queryClient = useQueryClient();
  const { data: tree } = useGetProjectTree();
  const { createNewArticle, isPending } = useNewArticle();
  const lastClosed = useWorkspaceStore(
    (state) => state.closedTabs[state.closedTabs.length - 1]
  );
  const reopenLastClosedTab = useWorkspaceStore(
    (state) => state.reopenLastClosedTab
  );

  const hasProjects = tree && tree.projects.length > 0;
  const lastClosedArticle =
    lastClosed &&
    queryClient.getQueryData<Article>(
      articleQueryKeys.DETAIL(lastClosed.tab.id)
    );

  return (
    <div className="flex h-full min-h-80 flex-col items-center justify-center gap-3.5 p-6 text-center text-text-muted">
      <h1 className="m-0 font-serif text-title font-normal text-text">
        {translateText([hasProjects ? "noArticlesOpen" : "noProjectsTitle"])}
      </h1>
      {tree && !hasProjects && (
        <p className="m-0 text-label text-text-faint">
          {translateText(["noProjectsHint"])}
        </p>
      )}
      {tree && (
        <button
          type="button"
          onClick={createNewArticle}
          disabled={isPending}
          className="min-h-[42px] rounded-[10px] border-none bg-primary px-[18px] text-body font-medium whitespace-pre text-white disabled:opacity-60"
        >
          {translateText([
            hasProjects ? "newArticleButton" : "newProjectButton"
          ])}
        </button>
      )}
      {lastClosedArticle && (
        <button
          type="button"
          onClick={reopenLastClosedTab}
          className="min-h-[38px] rounded-[10px] border border-divider bg-transparent px-3.5 text-label text-text-soft"
        >
          {translateText(["reopenButton"], {
            title: getArticleDisplayTitle(
              lastClosedArticle.title,
              articleText(["untitled"])
            )
          })}
        </button>
      )}
    </div>
  );
};

export default EditorEmptyState;
