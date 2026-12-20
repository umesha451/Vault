import { FC } from "react";

import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import Icon from "~community/common/components/atoms/Icon/Icon";
import RowMenu from "~community/common/components/molecules/RowMenu/RowMenu";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import ProjectNameForm from "~community/project/components/molecules/ProjectNameForm/ProjectNameForm";
import {
  ProjectTreeArticle,
  ProjectTreeProject
} from "~community/project/types/ProjectTypes";

interface Props {
  project: ProjectTreeProject;
  isExpanded: boolean;
  isSelected: boolean;
  activeArticleId: number | null;
  isRenaming: boolean;
  isRenamePending: boolean;
  onToggle: (projectId: number) => void;
  onOpenArticle: (articleId: number, projectId: number) => void;
  onStartRename: (projectId: number) => void;
  onRename: (projectId: number, name: string) => void;
  onCancelRename: () => void;
  onExportProject: (projectId: number) => void;
  onExportArticle: (articleId: number) => void;
  onDeleteProject: (project: ProjectTreeProject) => void;
  onDeleteArticle: (article: ProjectTreeArticle) => void;
}

const ProjectTreeItem: FC<Props> = ({
  project,
  isExpanded,
  isSelected,
  activeArticleId,
  isRenaming,
  isRenamePending,
  onToggle,
  onOpenArticle,
  onStartRename,
  onRename,
  onCancelRename,
  onExportProject,
  onExportArticle,
  onDeleteProject,
  onDeleteArticle
}) => {
  const translateText = useTranslator("workspaceModule", "nav");
  const treeText = useTranslator("projectModule", "tree");
  const formText = useTranslator("projectModule", "projectNameForm");
  const articleText = useTranslator("articleModule");

  return (
    <li className="flex flex-col gap-0.5">
      {isRenaming ? (
        <ProjectNameForm
          idPrefix={`rename-project-${project.id}`}
          initialName={project.name}
          submitLabel={formText(["save"])}
          isPending={isRenamePending}
          onSubmit={(name) => onRename(project.id, name)}
          onCancel={onCancelRename}
        />
      ) : (
        <div
          className={[
            "group flex items-center rounded-lg pr-1",
            isSelected ? "bg-row-hover" : "hover:bg-row-hover"
          ].join(" ")}
        >
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => onToggle(project.id)}
            className={[
              "flex min-h-9 min-w-0 flex-1 items-center gap-2.5 rounded-lg border-none bg-transparent pl-2.5 text-left text-body",
              isSelected ? "font-medium text-text-strong" : "text-text-soft"
            ].join(" ")}
          >
            <Icon
              name={isExpanded ? IconName.CHEVRON_DOWN : IconName.CHEVRON_RIGHT}
              size={14}
              strokeWidth={2}
            />
            <span className="flex-1 truncate">{project.name}</span>
            <span
              className="pr-1 text-caption font-normal text-text-faint"
              aria-label={translateText(["articleCount"], {
                count: project.articles.length
              })}
            >
              {project.articles.length}
            </span>
          </button>
          <RowMenu
            label={treeText(["moreActions"], { name: project.name })}
            items={[
              {
                label: treeText(["rename"]),
                onSelect: () => onStartRename(project.id)
              },
              {
                label: treeText(["exportMarkdown"]),
                onSelect: () => onExportProject(project.id)
              },
              {
                label: treeText(["delete"]),
                onSelect: () => onDeleteProject(project),
                isDanger: true
              }
            ]}
          />
        </div>
      )}

      {isExpanded && project.articles.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {project.articles.map((article) => {
            const isActive = article.id === activeArticleId;
            const title = getArticleDisplayTitle(
              article.title,
              articleText(["untitled"])
            );
            return (
              <li
                key={article.id}
                className={[
                  "group flex items-center rounded-[7px] pr-1",
                  isActive ? "bg-card" : "hover:bg-row-hover"
                ].join(" ")}
              >
                <button
                  type="button"
                  onClick={() => onOpenArticle(article.id, project.id)}
                  {...(isActive && { "aria-current": "page" as const })}
                  className={[
                    "flex min-h-8 min-w-0 flex-1 items-center border-none bg-transparent pr-1 pl-[30px] text-left text-label",
                    isActive
                      ? "text-text"
                      : "text-text-muted group-hover:text-text"
                  ].join(" ")}
                >
                  <span className="truncate">{title}</span>
                </button>
                <RowMenu
                  label={treeText(["moreActions"], { name: title })}
                  items={[
                    {
                      label: treeText(["exportMarkdown"]),
                      onSelect: () => onExportArticle(article.id)
                    },
                    {
                      label: treeText(["delete"]),
                      onSelect: () => onDeleteArticle(article),
                      isDanger: true
                    }
                  ]}
                />
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
};

export default ProjectTreeItem;
