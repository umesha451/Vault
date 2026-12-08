import { FC, KeyboardEvent } from "react";

import { useGetArticle } from "~community/article/api/ArticleApi";
import { getArticleDisplayTitle } from "~community/article/utils/articleUtils";
import useTranslator from "~community/common/hooks/useTranslator";
import EditorTab from "~community/workspace/components/molecules/EditorTab/EditorTab";

interface Props {
  articleId: number;
  isActive: boolean;
  onActivate: () => void;
  onClose: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  tabRef: (element: HTMLButtonElement | null) => void;
}

const ArticleTab: FC<Props> = ({ articleId, ...tabProps }) => {
  const articleText = useTranslator("articleModule");
  const { data: article } = useGetArticle(articleId);

  return (
    <EditorTab
      title={
        article
          ? getArticleDisplayTitle(article.title, articleText(["untitled"]))
          : null
      }
      {...tabProps}
    />
  );
};

export default ArticleTab;
