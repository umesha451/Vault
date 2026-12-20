import { FC, useState } from "react";

import {
  useDeleteArticle,
  useExportArticle
} from "~community/article/api/ArticleApi";
import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import LoadingState from "~community/common/components/atoms/LoadingState/LoadingState";
import ErrorState from "~community/common/components/molecules/ErrorState/ErrorState";
import ConfirmDialog, {
  ConfirmDialogContent
} from "~community/common/components/organisms/ConfirmDialog/ConfirmDialog";
import { ToastType } from "~community/common/enums/ToastType";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import {
  useDeleteProject,
  useExportProject,
  useGetProjectTree,
  useUpdateProject
} from "~community/project/api/ProjectApi";
import {
  ProjectTreeArticle,
  ProjectTreeProject
} from "~community/project/types/ProjectTypes";
import ProjectTreeItem from "~community/workspace/components/molecules/ProjectTreeItem/ProjectTreeItem";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import useOpenArticle from "~community/workspace/hooks/useOpenArticle";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

type PendingDelete =
  | { kind: "PROJECT"; project: ProjectTreeProject }
  | { kind: "ARTICLE"; article: ProjectTreeArticle };

/** Project tree with rename and delete. Deleting asks for confirmation first. */
const ProjectTree: FC = () => {
  const translateText = useTranslator("workspaceModule", "nav");
  const treeText = useTranslator("projectModule", "tree");
  const articleText = useTranslator("articleModule");
  const showErrorToast = useApiErrorToast();
  const { setToastMessage } = useToast();
  const { data: tree, isError, refetch } = useGetProjectTree();
  const expandedProjectIds = useWorkspaceStore(
    (state) => state.expandedProjectIds
  );
  const selectedProjectId = useWorkspaceStore(
    (state) => state.selectedProjectId
  );
  const toggleProjectExpanded = useWorkspaceStore(
    (state) => state.toggleProjectExpanded
  );
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const forgetTabs = useWorkspaceStore((state) => state.forgetTabs);
  const activeTab = useActiveTab();
  const openArticle = useOpenArticle();
  const [renamingProjectId, setRenamingProjectId] = useState<number | null>(
    null
  );
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(
    null
  );

  const showDeletedToast = (key: string): void => {
    setPendingDelete(null);
    setToastMessage({ toastType: ToastType.SUCCESS, title: treeText([key]) });
  };

  const handleDeleteError: typeof showErrorToast = (error) => {
    setPendingDelete(null);
    showErrorToast(error);
  };

  const updateProject = useUpdateProject(
    () => setRenamingProjectId(null),
    showErrorToast
  );
  const removeDraft = useArticleDraftStore((state) => state.removeDraft);

  // Closing a tab writes its draft one last time, so drafts go once the delete is done.
  const handleProjectDeleted = (): void => {
    if (pendingDelete && pendingDelete.kind === "PROJECT") {
      pendingDelete.project.articles.forEach((article) =>
        removeDraft(article.id)
      );
    }
    showDeletedToast("projectDeleted");
  };

  const handleArticleDeleted = (articleId: number): void => {
    removeDraft(articleId);
    showDeletedToast("articleDeleted");
  };

  const deleteProject = useDeleteProject(
    handleProjectDeleted,
    handleDeleteError
  );
  const deleteArticle = useDeleteArticle(
    handleArticleDeleted,
    handleDeleteError
  );

  const exportProject = useExportProject(showErrorToast);
  const exportArticle = useExportArticle(showErrorToast);

  const activeArticleId =
    activeTab && activeTab.kind === TabKind.ARTICLE ? activeTab.id : null;

  const handleToggle = (projectId: number): void => {
    selectProject(projectId);
    toggleProjectExpanded(projectId);
  };

  const handleRename = (projectId: number, name: string): void => {
    updateProject.mutate({ id: projectId, payload: { name } });
  };

  // Tabs of the deleted item are dropped first, so an open editor's last autosave
  // reaches the server before the delete does.
  const handleConfirmDelete = (): void => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "PROJECT") {
      const projectId = pendingDelete.project.id;
      forgetTabs((tab) => tab.projectId === projectId);
      deleteProject.mutate(projectId);
      return;
    }
    const articleId = pendingDelete.article.id;
    forgetTabs((tab) => tab.kind === TabKind.ARTICLE && tab.id === articleId);
    deleteArticle.mutate(articleId);
  };

  const getDialogContent = (): ConfirmDialogContent | null => {
    if (!pendingDelete) return null;
    if (pendingDelete.kind === "PROJECT") {
      const count = pendingDelete.project.articles.length;
      return {
        title: treeText(["deleteProjectTitle"], {
          name: pendingDelete.project.name
        }),
        description:
          count > 0
            ? treeText(["deleteProjectDescription"], { count })
            : treeText(["deleteEmptyProjectDescription"])
      };
    }
    const title = pendingDelete.article.title;
    return {
      title: treeText(["deleteArticleTitle"], {
        title: getArticleDisplayTitle(title, articleText(["untitled"]))
      }),
      description: treeText(["deleteArticleDescription"])
    };
  };

  if (isError) {
    return (
      <ErrorState
        message={translateText(["loadFailed"])}
        onRetry={() => refetch()}
        className="px-2.5"
      />
    );
  }

  if (!tree) return <LoadingState className="px-2.5" />;

  if (tree.projects.length === 0) {
    return (
      <p className="m-0 px-2.5 text-label text-text-faint">
        {translateText(["noProjects"])}
      </p>
    );
  }

  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {tree.projects.map((project) => (
          <ProjectTreeItem
            key={project.id}
            project={project}
            isExpanded={expandedProjectIds.includes(project.id)}
            isSelected={project.id === selectedProjectId}
            activeArticleId={activeArticleId}
            isRenaming={project.id === renamingProjectId}
            isRenamePending={updateProject.isPending}
            onToggle={handleToggle}
            onOpenArticle={openArticle}
            onStartRename={setRenamingProjectId}
            onRename={handleRename}
            onCancelRename={() => setRenamingProjectId(null)}
            onExportProject={exportProject.mutate}
            onExportArticle={exportArticle.mutate}
            onDeleteProject={(item) =>
              setPendingDelete({ kind: "PROJECT", project: item })
            }
            onDeleteArticle={(item) =>
              setPendingDelete({ kind: "ARTICLE", article: item })
            }
          />
        ))}
      </ul>
      <ConfirmDialog
        content={getDialogContent()}
        confirmLabel={treeText(["delete"])}
        cancelLabel={treeText(["cancel"])}
        isPending={deleteProject.isPending || deleteArticle.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
};

export default ProjectTree;
