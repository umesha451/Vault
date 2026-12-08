import { FC } from "react";

import useTranslator from "~community/common/hooks/useTranslator";
import useReadabilityReport from "~community/readability/hooks/useReadabilityReport";

interface Props {
  articleId: number;
}

/** "· Grade 8" after the save status in the tab bar. */
const ReadabilityGrade: FC<Props> = ({ articleId }) => {
  const translateText = useTranslator("readabilityModule", "panel");
  const report = useReadabilityReport(articleId);

  if (!report || report.grade === null) return null;

  return (
    <span className="mr-2.5 mb-3.5 flex items-center gap-1.5 text-caption whitespace-nowrap">
      <span aria-hidden="true" className="text-text-faint">
        ·
      </span>
      <span className="text-text">
        {translateText(["statusGrade"], { grade: report.grade })}
      </span>
    </span>
  );
};

export default ReadabilityGrade;
