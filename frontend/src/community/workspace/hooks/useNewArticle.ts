import { useCallback } from "react";

import { useCreateArticle } from "~community/article/api/ArticleApi";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import { useGetProjectTree } from "~community/project/api/ProjectApi";
import useOpenArticle from "~community/workspace/hooks/useOpenArticle";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface UseNewArticle {
  createNewArticle: () => void;
  isPending: boolean;
}

/**
 * Creates an untitled article in the current project and opens it. With no projects yet,
 * it opens the "New project" form in the nav instead. Used by the nav, the tab bar, the
 * empty state and Ctrl+T.
 */
const useNewArticle = (): UseNewArticle => {
  const { data: tree } = useGetProjectTree();
  const selectedProjectId = useWorkspaceStore(
    (state) => state.selectedProjectId
  );
  const isNavCollapsed = useWorkspaceStore((state) => state.isNavCollapsed);
  const toggleNav = useWorkspaceStore((state) => state.toggleNav);
  const setFocusMode = useWorkspaceStore((state) => state.setFocusMode);
  const setCreatingProject = useWorkspaceStore(
    (state) => state.setCreatingProject
  );
  const openArticle = useOpenArticle();
  const showErrorToast = useApiErrorToast();

  const { mutate, isPending } = useCreateArticle(
    (article) => openArticle(article.id, article.projectId),
    showErrorToast
  );

  const createNewArticle = useCallback(() => {
    if (isPending || !tree) return;

    const selectedProject = tree.projects.find(
      (project) => project.id === selectedProjectId
    );
    const targetProject = selectedProject ? selectedProject : tree.projects[0];

    if (!targetProject) {
      setFocusMode(false);
      if (isNavCollapsed) toggleNav();
      setCreatingProject(true);
      return;
    }
    mutate({ projectId: targetProject.id });
  }, [
    isPending,
    tree,
    selectedProjectId,
    isNavCollapsed,
    toggleNav,
    setFocusMode,
    setCreatingProject,
    mutate
  ]);

  return { createNewArticle, isPending };
};

export default useNewArticle;
