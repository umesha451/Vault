import { FC, useEffect, useState } from "react";

import { DateTime } from "luxon";

import { useGetArticle } from "~community/article/api/ArticleApi";
import {
  JUST_NOW_SECONDS,
  SAVE_STATUS_REFRESH_MS
} from "~community/article/constants/articleConstants";
import { SaveStatus as SaveStatusEnum } from "~community/article/enums/SaveStatus";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";
import useActiveReadabilityReport from "~community/readability/hooks/useActiveReadabilityReport";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface Props {
  articleId: number;
}

/** "✓ Saved · 2 min ago", "Saving…" or "Not saved" for the active article. */
const SaveStatus: FC<Props> = ({ articleId }) => {
  const translateText = useTranslator("articleModule", "saveStatus");
  const readabilityText = useTranslator("readabilityModule", "panel");
  const report = useActiveReadabilityReport();
  const { data: article } = useGetArticle(articleId);
  const status = useWorkspaceStore(
    (state) => state.saveStatusByArticleId[articleId]
  );
  const [now, setNow] = useState(() => DateTime.now());

  useEffect(() => {
    const timer = setInterval(
      () => setNow(DateTime.now()),
      SAVE_STATUS_REFRESH_MS
    );
    return () => clearInterval(timer);
  }, []);

  if (!article) return null;

  const isSaving =
    status === SaveStatusEnum.DIRTY || status === SaveStatusEnum.SAVING;
  const updatedAt = DateTime.fromISO(article.updatedAt);
  const relative =
    now.diff(updatedAt, "seconds").seconds < JUST_NOW_SECONDS
      ? translateText(["justNow"])
      : updatedAt.toRelative({ base: now, style: "short" });

  return (
    <span
      role="status"
      className="mr-2.5 mb-3.5 flex items-center gap-1.5 text-caption whitespace-nowrap text-text-faint"
    >
      {isSaving && translateText(["saving"])}
      {status === SaveStatusEnum.ERROR && (
        <span className="text-danger">{translateText(["notSaved"])}</span>
      )}
      {!isSaving && status !== SaveStatusEnum.ERROR && relative && (
        <>
          <Icon name={IconName.CHECK} size={13} strokeWidth={2.2} />
          {translateText(["saved"], { time: relative })}
        </>
      )}
      {report && report.grade !== null && (
        <>
          <span aria-hidden="true">·</span>
          <span className="text-text">
            {readabilityText(["statusGrade"], { grade: report.grade })}
          </span>
        </>
      )}
    </span>
  );
};

export default SaveStatus;
