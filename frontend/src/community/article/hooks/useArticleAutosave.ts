import { useCallback, useEffect, useRef } from "react";

import { useUpdateArticle } from "~community/article/api/ArticleApi";
import { AUTOSAVE_DELAY_MS } from "~community/article/constants/articleConstants";
import { SaveStatus } from "~community/article/enums/SaveStatus";
import { UpdateArticlePayload } from "~community/article/types/ArticleTypes";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import { useWorkspaceStore } from "~community/workspace/store/workspaceStore";

interface UseArticleAutosave {
  /** Queue changed fields; they are sent together after a pause in typing. */
  scheduleSave: (payload: UpdateArticlePayload) => void;
}

/**
 * Debounced autosave for one article. Saves run one at a time so an older save never
 * lands after a newer one; a failed save keeps its changes queued for the next attempt.
 * Pending changes are sent when the editor closes, and leaving the page warns while
 * something is unsaved.
 */
const useArticleAutosave = (articleId: number): UseArticleAutosave => {
  const setSaveStatus = useWorkspaceStore((state) => state.setSaveStatus);
  const showErrorToast = useApiErrorToast();
  const pendingRef = useRef<UpdateArticlePayload | null>(null);
  const inFlightRef = useRef<UpdateArticlePayload | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushRef = useRef<() => void>(() => {});

  const { mutate } = useUpdateArticle(
    () => {
      inFlightRef.current = null;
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
      showErrorToast(error);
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
    setSaveStatus(articleId, SaveStatus.SAVING);
    mutate({ id: articleId, payload });
  }, [articleId, mutate, setSaveStatus]);

  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  const scheduleSave = useCallback(
    (payload: UpdateArticlePayload) => {
      pendingRef.current = { ...pendingRef.current, ...payload };
      setSaveStatus(articleId, SaveStatus.DIRTY);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, AUTOSAVE_DELAY_MS);
    },
    [articleId, flush, setSaveStatus]
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
      if (pendingRef.current || inFlightRef.current) {
        flush();
        event.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      flush();
    };
  }, [flush]);

  return { scheduleSave };
};

export default useArticleAutosave;
