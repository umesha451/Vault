import { FC } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import { ProjectTreeProject } from "~community/project/types/ProjectTypes";

interface Props {
  project: ProjectTreeProject;
  isExpanded: boolean;
  isSelected: boolean;
  activeArticleId: number | null;
  onToggle: (projectId: number) => void;
  onOpenArticle: (articleId: number, projectId: number) => void;
}

const ProjectTreeItem: FC<Props> = ({
  project,
  isExpanded,
  isSelected,
  activeArticleId,
  onToggle,
  onOpenArticle
}) => {
  const translateText = useTranslator("workspaceModule", "nav");
  const articleText = useTranslator("articleModule");

  return (
    <li className="flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => onToggle(project.id)}
        className={[
          "flex min-h-9 w-full items-center gap-2.5 rounded-lg border-none px-2.5 text-left text-body",
          isSelected
            ? "bg-row-hover font-medium text-text-strong"
            : "bg-transparent text-text-soft hover:bg-row-hover"
        ].join(" ")}
      >
        <Icon
          name={isExpanded ? IconName.CHEVRON_DOWN : IconName.CHEVRON_RIGHT}
          size={14}
          strokeWidth={2}
        />
        <span className="flex-1 truncate">{project.name}</span>
        <span
          className="text-caption font-normal text-text-faint"
          aria-label={translateText(["articleCount"], {
            count: project.articles.length
          })}
        >
          {project.articles.length}
        </span>
      </button>

      {isExpanded && project.articles.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {project.articles.map((article) => {
            const isActive = article.id === activeArticleId;
            return (
              <li key={article.id}>
                <button
                  type="button"
                  onClick={() => onOpenArticle(article.id, project.id)}
                  {...(isActive && { "aria-current": "page" as const })}
                  className={[
                    "flex min-h-8 w-full items-center rounded-[7px] border-none pr-2.5 pl-[30px] text-left text-label",
                    isActive
                      ? "bg-card text-text"
                      : "bg-transparent text-text-muted hover:bg-row-hover hover:text-text"
                  ].join(" ")}
                >
                  <span className="truncate">
                    {article.title.length > 0
                      ? article.title
                      : articleText(["untitled"])}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
};

export default ProjectTreeItem;
