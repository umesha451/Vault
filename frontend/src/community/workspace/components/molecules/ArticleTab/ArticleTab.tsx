import { FC } from "react";

import { useGetArticle } from "~community/article/api/ArticleApi";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  articleId: number;
  isActive: boolean;
  onActivate: () => void;
  onClose: () => void;
}

const ArticleTab: FC<Props> = ({
  articleId,
  isActive,
  onActivate,
  onClose
}) => {
  const translateText = useTranslator("workspaceModule", "editor");
  const articleText = useTranslator("articleModule");
  const { data: article } = useGetArticle(articleId);

  // Empty while the article loads; never a made-up title.
  const title =
    article && getArticleDisplayTitle(article.title, articleText(["untitled"]));
  const closeLabel = title
    ? `${translateText(["closeTabLabel"])}: ${title}`
    : translateText(["closeTabLabel"]);

  return (
    <div
      className={[
        "flex h-9 flex-none items-center rounded-t-[9px]",
        isActive ? "bg-bg text-text-strong" : "text-text-muted hover:text-text"
      ].join(" ")}
    >
      <button
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={onActivate}
        className="h-9 max-w-[180px] truncate border-none bg-transparent pr-1.5 pl-3 text-label text-inherit"
      >
        {title}
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        title={translateText(["closeTab"])}
        className="flex h-9 w-7 items-center justify-center border-none bg-transparent text-inherit"
      >
        <Icon name={IconName.CLOSE} size={13} strokeWidth={2.2} />
      </button>
    </div>
  );
};

export default ArticleTab;
