import { FC } from "react";

import { useGetArticle } from "~community/article/api/ArticleApi";
import ArticleEditorBody from "~community/article/components/organisms/ArticleEditorBody/ArticleEditorBody";
import LoadingState from "~community/common/components/atoms/LoadingState/LoadingState";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  articleId: number;
  showComments: boolean;
  onCloseTab: () => void;
}

/** Loads an article and shows its editor, or an error with a way to close the tab. */
const ArticleEditor: FC<Props> = ({ articleId, showComments, onCloseTab }) => {
  const translateText = useTranslator("articleModule", "editor");
  const { data: article, isError } = useGetArticle(articleId);

  if (isError) {
    return (
      <div className="flex h-full min-h-80 flex-col items-center justify-center gap-3.5 p-6 text-center">
        <p className="m-0 text-body text-text-muted">
          {translateText(["loadFailed"])}
        </p>
        <button
          type="button"
          onClick={onCloseTab}
          className="min-h-[38px] rounded-[10px] border border-divider bg-transparent px-3.5 text-label text-text-soft"
        >
          {translateText(["closeTab"])}
        </button>
      </div>
    );
  }

  if (!article)
    return <LoadingState className="mx-auto max-w-[680px] px-8 pt-11" />;

  return <ArticleEditorBody article={article} showComments={showComments} />;
};

export default ArticleEditor;
