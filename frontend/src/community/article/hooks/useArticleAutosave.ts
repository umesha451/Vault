import { useCallback, useEffect, useRef } from "react";

import { useUpdateArticle } from "~community/article/api/ArticleApi";
import {
  AUTOSAVE_DELAY_MS,
  AUTOSAVE_RETRY_MS,
  DRAFT_WRITE_INTERVAL_MS
} from "~community/article/constants/articleConstants";
import { SaveStatus } from "~community/article/enums/SaveStatus";
import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import { useArticleStore } from "~community/article/store/articleStore";
import { UpdateArticlePayload } from "~community/article/types/ArticleTypes";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";

interface UseArticleAutosave {
  /** Queue changed fields; they are sent together after a pause in typing. */
  scheduleSave: (payload: UpdateArticlePayload) => void;
}

/**
 * Debounced autosave for one article. Saves run one at a time so an older save never
 * lands after a newer one; a failed save keeps its changes queued and is retried on its own
 * (after a pause, and when the browser comes back online).
 *
 * Every change is also written to the local draft cache within DRAFT_WRITE_INTERVAL_MS, and
 * the draft is removed once the server confirms a save that includes the latest change, so
 * a crash or a lost connection loses at most a fraction of a second of typing.
 */
const useArticleAutosave = (
  articleId: number,
  savedUpdatedAt: string
): UseArticleAutosave => {
  const setSaveStatus = useArticleStore((state) => state.setSaveStatus);
  const saveDraft = useArticleDraftStore((state) => state.saveDraft);
  const rebaseDraft = useArticleDraftStore((state) => state.rebaseDraft);
  const removeDraft = useArticleDraftStore((state) => state.removeDraft);
  const showErrorToast = useApiErrorToast();
  const pendingRef = useRef<UpdateArticlePayload | null>(null);
  const inFlightRef = useRef<UpdateArticlePayload | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushRef = useRef<() => void>(() => {});
  // Draft cache: changes not yet written locally, and the throttle timer.
  const draftChangesRef = useRef<UpdateArticlePayload | null>(null);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Every scheduleSave bumps the revision; a save carries the revision it was sent at.
  const revisionRef = useRef(0);
  const sentRevisionRef = useRef(0);
  const knownUpdatedAtRef = useRef(savedUpdatedAt);
  const failuresRef = useRef(0);

  const writeDraft = useCallback(() => {
    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }
    const changes = draftChangesRef.current;
    if (!changes) return;
    draftChangesRef.current = null;
    saveDraft(articleId, changes, knownUpdatedAtRef.current);
  }, [articleId, saveDraft]);

  const { mutate } = useUpdateArticle(
    (updated) => {
      inFlightRef.current = null;
      failuresRef.current = 0;
      knownUpdatedAtRef.current = updated.updatedAt;
      if (revisionRef.current === sentRevisionRef.current) {
        // Everything typed so far is on the server: the draft is no longer needed.
        if (draftTimerRef.current) {
          clearTimeout(draftTimerRef.current);
          draftTimerRef.current = null;
        }
        draftChangesRef.current = null;
        removeDraft(articleId);
      } else {
        rebaseDraft(articleId, updated.updatedAt);
      }
      if (pendingRef.current) {
        flushRef.current();
        return;
      }
      setSaveStatus(articleId, SaveStatus.SAVED);
    },
    (error) => {
      // Keep the failed changes, under any newer ones, for the next save.
      pendingRef.current = { ...inFlightRef.current, ...pendingRef.current };
      inFlightRef.current = null;
      setSaveStatus(articleId, SaveStatus.ERROR);
      failuresRef.current += 1;
      // One toast per run of failures; the text is safe in the draft meanwhile.
      if (failuresRef.current === 1) showErrorToast(error);
      if (!timerRef.current) {
        timerRef.current = setTimeout(
          () => flushRef.current(),
          AUTOSAVE_RETRY_MS
        );
      }
    }
  );

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const payload = pendingRef.current;
    if (!payload || inFlightRef.current) return;

    pendingRef.current = null;
    inFlightRef.current = payload;
    sentRevisionRef.current = revisionRef.current;
    setSaveStatus(articleId, SaveStatus.SAVING);
    mutate({ id: articleId, payload });
  }, [articleId, mutate, setSaveStatus]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const scheduleSave = useCallback(
    (payload: UpdateArticlePayload) => {
      revisionRef.current += 1;
      pendingRef.current = { ...pendingRef.current, ...payload };
      draftChangesRef.current = { ...draftChangesRef.current, ...payload };
      // Throttled, not debounced: steady typing still reaches the draft every interval.
      if (!draftTimerRef.current) {
        draftTimerRef.current = setTimeout(writeDraft, DRAFT_WRITE_INTERVAL_MS);
      }
      setSaveStatus(articleId, SaveStatus.DIRTY);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, AUTOSAVE_DELAY_MS);
    },
    [articleId, flush, setSaveStatus, writeDraft]
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
      writeDraft();
      if (pendingRef.current || inFlightRef.current) {
        flush();
        event.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("online", flush);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("online", flush);
      writeDraft();
      flush();
    };
  }, [flush, writeDraft]);

  return { scheduleSave };
};

export default useArticleAutosave;
