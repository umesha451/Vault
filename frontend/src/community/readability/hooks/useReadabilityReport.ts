import { useReadabilityStore } from "~community/readability/store/readabilityStore";
import { ReadabilityReport } from "~community/readability/types/ReadabilityTypes";

/**
 * Latest readability report of an article, or null when no article is given or its editor
 * has not reported yet.
 */
const useReadabilityReport = (
  articleId: number | null
): ReadabilityReport | null => {
  const report = useReadabilityStore((state) =>
    articleId !== null ? state.readabilityByArticleId[articleId] : null
  );
  return report ? report : null;
};

export default useReadabilityReport;
