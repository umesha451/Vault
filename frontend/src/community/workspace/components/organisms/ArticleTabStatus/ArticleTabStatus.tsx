import { FC } from "react";

import { useGetArticle } from "~community/article/api/ArticleApi";
import SaveStatus from "~community/article/components/molecules/SaveStatus/SaveStatus";
import ReadabilityGrade from "~community/readability/components/molecules/ReadabilityGrade/ReadabilityGrade";
import useReadabilityReport from "~community/readability/hooks/useReadabilityReport";

interface Props {
  articleId: number;
}

/** Save status and grade of the active article, beside the tabs. Each shows once known. */
const ArticleTabStatus: FC<Props> = ({ articleId }) => {
  const { data: article } = useGetArticle(articleId);
  const report = useReadabilityReport(articleId);

  return (
    <>
      {article && (
        <SaveStatus articleId={articleId} updatedAt={article.updatedAt} />
      )}
      {report && report.grade !== null && (
        <ReadabilityGrade grade={report.grade} />
      )}
    </>
  );
};

export default ArticleTabStatus;
