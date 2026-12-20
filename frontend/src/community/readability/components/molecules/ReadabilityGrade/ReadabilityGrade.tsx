import { FC } from "react";

import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  grade: number;
}

/** "· Grade 8" after the save status in the tab bar. */
const ReadabilityGrade: FC<Props> = ({ grade }) => {
  const translateText = useTranslator("readabilityModule", "panel");

  return (
    <span className="mr-2.5 flex flex-none items-center gap-1.5 text-caption whitespace-nowrap">
      <span aria-hidden="true" className="text-text-faint">
        ·
      </span>
      <span className="text-text">
        {translateText(["statusGrade"], { grade })}
      </span>
    </span>
  );
};

export default ReadabilityGrade;
