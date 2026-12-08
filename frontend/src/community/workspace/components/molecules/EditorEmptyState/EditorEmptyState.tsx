import { FC } from "react";

import { useQueryClient } from "@tanstack/react-query";

import useTranslator from "~community/common/hooks/useTranslator";
import { useGetProjectTree } from "~community/project/api/ProjectApi";
import useNewArticle from "~community/workspace/hooks/useNewArticle";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";
import { getCachedTabTitle } from "~community/workspace/utils/tabTitles";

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
  const lastClosedTitle =
    lastClosed &&
    getCachedTabTitle(queryClient, lastClosed.tab, articleText(["untitled"]));

  return (
    <div className="flex h-full min-h-80 flex-col items-center justify-center gap-3.5 p-6 text-center text-text-muted">
      <h2 className="m-0 font-serif text-title font-normal text-text">
        {translateText([hasProjects ? "noArticlesOpen" : "noProjectsTitle"])}
      </h2>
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
      {lastClosedTitle && (
        <button
          type="button"
          onClick={reopenLastClosedTab}
          className="min-h-[38px] rounded-[10px] border border-divider bg-transparent px-3.5 text-label text-text-soft"
        >
          {translateText(["reopenButton"], { title: lastClosedTitle })}
        </button>
      )}
    </div>
  );
};

export default EditorEmptyState;
