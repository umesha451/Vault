import { FC } from "react";

import {
  useGetArticle,
  useUpdateArticle
} from "~community/article/api/ArticleApi";
import { ArticleFont } from "~community/article/enums/ArticleFont";
import IconButton from "~community/common/components/atoms/IconButton/IconButton";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  articleId: number;
}

/** Switches the article between serif and sans-serif; the choice is saved with the article. */
const ArticleFontToggle: FC<Props> = ({ articleId }) => {
  const translateText = useTranslator("articleModule", "editor");
  const showErrorToast = useApiErrorToast();
  const { data: article } = useGetArticle(articleId);
  const updateArticle = useUpdateArticle(() => {}, showErrorToast);

  if (!article) return null;

  // While the change is saving, show the font being saved.
  const pendingFont =
    updateArticle.isPending && updateArticle.variables.payload.font;
  const font = pendingFont ? pendingFont : article.font;
  const isSans = font === ArticleFont.SANS;

  const handleToggle = (): void => {
    if (updateArticle.isPending) return;
    updateArticle.mutate({
      id: articleId,
      payload: { font: isSans ? ArticleFont.SERIF : ArticleFont.SANS }
    });
  };

  return (
    <IconButton
      label={translateText(["sansFont"])}
      onClick={handleToggle}
      isPressed={isSans}
    >
      <span
        aria-hidden="true"
        className={`text-label leading-none font-semibold ${isSans ? "font-sans" : "font-serif"}`}
      >
        Aa
      </span>
    </IconButton>
  );
};

export default ArticleFontToggle;
