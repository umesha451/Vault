import { useCallback } from "react";

import {
  useReopenComment,
  useResolveComment
} from "~community/comment/api/CommentApi";
import { useCommentStore } from "~community/comment/store/commentStore";
import { ToastType } from "~community/common/enums/ToastType";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";

interface UseResolveWithUndo {
  resolve: (commentId: number) => void;
  isPending: boolean;
}

/** Resolves a thread, closes it, and offers Undo (reopen) in a toast. */
const useResolveWithUndo = (): UseResolveWithUndo => {
  const translateText = useTranslator("commentModule", "thread");
  const commonText = useTranslator("commonModule", "toast");
  const showErrorToast = useApiErrorToast();
  const { setToastMessage } = useToast();
  const setOpenThread = useCommentStore((state) => state.setOpenThread);
  const { mutate: reopen } = useReopenComment(() => {}, showErrorToast);

  const { mutate, isPending } = useResolveComment((commentId) => {
    setOpenThread(null);
    setToastMessage({
      toastType: ToastType.INFO,
      title: translateText(["resolved"]),
      actionLabel: commonText(["undo"]),
      onAction: () => reopen(commentId)
    });
  }, showErrorToast);

  const resolve = useCallback(
    (commentId: number) => {
      if (!isPending) mutate(commentId);
    },
    [isPending, mutate]
  );

  return { resolve, isPending };
};

export default useResolveWithUndo;
