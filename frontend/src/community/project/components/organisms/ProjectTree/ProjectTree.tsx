import { FC } from "react";

import useTranslator from "~community/common/hooks/useTranslator";
import { useGetProjectTree } from "~community/project/api/ProjectApi";
import ProjectTreeItem from "~community/project/components/molecules/ProjectTreeItem/ProjectTreeItem";
import { TabKind } from "~community/workspace/enums/TabKind";
import useActiveTab from "~community/workspace/hooks/useActiveTab";
import useOpenArticle from "~community/workspace/hooks/useOpenArticle";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

const ProjectTree: FC = () => {
  const translateText = useTranslator("workspaceModule", "nav");
  const { data: tree } = useGetProjectTree();
  const expandedProjectIds = useWorkspaceStore(
    (state) => state.expandedProjectIds
  );
  const selectedProjectId = useWorkspaceStore(
    (state) => state.selectedProjectId
  );
  const activeTab = useActiveTab();
  const toggleProjectExpanded = useWorkspaceStore(
    (state) => state.toggleProjectExpanded
  );
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const openArticle = useOpenArticle();

  const activeArticleId =
    activeTab && activeTab.kind === TabKind.ARTICLE ? activeTab.id : null;

  const handleToggle = (projectId: number): void => {
    selectProject(projectId);
    toggleProjectExpanded(projectId);
  };

  if (!tree) return null;

  if (tree.projects.length === 0) {
    return (
      <p className="m-0 px-2.5 text-label text-text-faint">
        {translateText(["noProjects"])}
      </p>
    );
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
      {tree.projects.map((project) => (
        <ProjectTreeItem
          key={project.id}
          project={project}
          isExpanded={expandedProjectIds.includes(project.id)}
          isSelected={project.id === selectedProjectId}
          activeArticleId={activeArticleId}
          onToggle={handleToggle}
          onOpenArticle={openArticle}
        />
      ))}
    </ul>
  );
};

export default ProjectTree;
