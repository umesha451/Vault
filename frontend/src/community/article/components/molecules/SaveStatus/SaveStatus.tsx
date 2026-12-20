import { FC, useEffect, useState } from "react";

import { DateTime } from "luxon";

import {
  JUST_NOW_SECONDS,
  SAVE_STATUS_REFRESH_MS
} from "~community/article/constants/articleConstants";
import { SaveStatus as SaveStatusEnum } from "~community/article/enums/SaveStatus";
import { useArticleStore } from "~community/article/store/articleStore";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  articleId: number;
  /** When the server last saved the article (ISO). */
  updatedAt: string;
}

/** "✓ Saved · 2 min ago", "Saving…" or "Not saved" for the active article. */
const SaveStatus: FC<Props> = ({ articleId, updatedAt }) => {
  const translateText = useTranslator("articleModule", "saveStatus");
  const status = useArticleStore(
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

  const isSaving =
    status === SaveStatusEnum.DIRTY || status === SaveStatusEnum.SAVING;
  const savedAt = DateTime.fromISO(updatedAt);
  const relative =
    now.diff(savedAt, "seconds").seconds < JUST_NOW_SECONDS
      ? translateText(["justNow"])
      : savedAt.toRelative({ base: now, style: "short" });

  return (
    <span
      role="status"
      className="mr-2.5 flex min-w-0 items-center gap-1.5 text-caption whitespace-nowrap text-text-faint"
    >
      {isSaving && (
        <span className="truncate">{translateText(["saving"])}</span>
      )}
      {status === SaveStatusEnum.ERROR && (
        <span className="truncate text-danger">
          {translateText(["notSaved"])}
        </span>
      )}
      {!isSaving && status !== SaveStatusEnum.ERROR && relative && (
        <>
          <span className="flex flex-none">
            <Icon name={IconName.CHECK} size={13} strokeWidth={2.2} />
          </span>
          <span className="truncate">
            {translateText(["saved"], { time: relative })}
          </span>
        </>
      )}
    </span>
  );
};

export default SaveStatus;
