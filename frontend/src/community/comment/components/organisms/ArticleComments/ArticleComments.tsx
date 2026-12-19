import { FC, useEffect, useMemo, useRef, useState } from "react";

import { Editor } from "@tiptap/core";
import { BubbleMenu } from "@tiptap/react/menus";
import { createPortal } from "react-dom";

import {
  useCreateComment,
  useGetComments
} from "~community/comment/api/CommentApi";
import CommentBubble from "~community/comment/components/molecules/CommentBubble/CommentBubble";
import CommentComposer from "~community/comment/components/molecules/CommentComposer/CommentComposer";
import CommentThread from "~community/comment/components/organisms/CommentThread/CommentThread";
import { MAX_QUOTE_LENGTH } from "~community/comment/constants/commentConstants";
import {
  applyCommentWidgetSettings,
  getCommentWidgets
} from "~community/comment/extensions/CommentWidgets";
import { useCommentStore } from "~community/comment/store/commentStore";
import { CommentWidget } from "~community/comment/types/CommentTypes";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  editor: Editor | null;
  articleId: number;
  projectId: number;
  /** Mirrors the toolbar's comments toggle. */
  isVisible: boolean;
  /** Widget hosts from useCommentEditorSupport. */
  elements: Map<string, HTMLElement>;
}

interface PendingRange {
  from: number;
  to: number;
  quote: string;
}

/**
 * Comments in an article: feeds the CommentWidgets extension (open ids, open thread),
 * renders bubbles and the inline thread into its widgets, and offers "Comment" on a
 * text selection.
 */
const ArticleComments: FC<Props> = ({
  editor,
  articleId,
  projectId,
  isVisible,
  elements
}) => {
  const translateText = useTranslator("commentModule", "composer");
  const showErrorToast = useApiErrorToast();
  const { data: list } = useGetComments(projectId);
  const openThreadId = useCommentStore((state) => state.openThreadId);
  const setOpenThread = useCommentStore((state) => state.setOpenThread);
  const [widgets, setWidgets] = useState<CommentWidget[]>([]);
  const [pendingRange, setPendingRange] = useState<PendingRange | null>(null);
  // BubbleMenu registers shouldShow once, so it reads the composing state from a ref.
  const pendingRangeRef = useRef<PendingRange | null>(null);

  const updatePendingRange = (range: PendingRange | null): void => {
    pendingRangeRef.current = range;
    setPendingRange(range);
  };

  const messageCounts = useMemo(
    () =>
      new Map(
        list
          ? list.comments
              .filter((comment) => comment.articleId === articleId)
              .map((comment) => [comment.id, comment.replyCount + 1])
          : []
      ),
    [list, articleId]
  );

  // Tell the extension which comments are open and which thread to show.
  const openIdsKey = Array.from(messageCounts.keys()).join(",");
  useEffect(() => {
    if (!editor || !list) return;
    applyCommentWidgetSettings(editor, {
      openIds: Array.from(messageCounts.keys()),
      openThreadId,
      isVisible
    });
    // messageCounts is summarised by openIdsKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, list, openIdsKey, openThreadId, isVisible]);

  // Re-read the widgets whenever the document or the settings change.
  useEffect(() => {
    if (!editor) return;
    const handleTransaction = (): void => {
      const next = getCommentWidgets(editor.state);
      setWidgets((current) =>
        current.map((item) => item.key).join() ===
        next.map((item) => item.key).join()
          ? current
          : next
      );
    };
    handleTransaction();
    editor.on("transaction", handleTransaction);
    return () => {
      editor.off("transaction", handleTransaction);
    };
  }, [editor]);

  const createComment = useCreateComment((comment) => {
    updatePendingRange(null);
    if (editor && pendingRange) {
      editor
        .chain()
        .setTextSelection({ from: pendingRange.from, to: pendingRange.to })
        .setMark("comment", { commentId: comment.id })
        .setTextSelection(pendingRange.to)
        .run();
    }
  }, showErrorToast);

  const handleStartComment = (): void => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    updatePendingRange({
      from,
      to,
      quote: editor.state.doc
        .textBetween(from, to, " ")
        .slice(0, MAX_QUOTE_LENGTH)
    });
  };

  const handleSubmitComment = (body: string): void => {
    if (!pendingRange) return;
    createComment.mutate({ articleId, quote: pendingRange.quote, body });
  };

  return (
    <>
      {editor && isVisible && (
        <BubbleMenu
          editor={editor}
          pluginKey="commentMenu"
          // Below the selection: the formatting toolbar sits above it.
          options={{ placement: "bottom" }}
          shouldShow={({ editor: current, from, to }) =>
            pendingRangeRef.current !== null ||
            (from !== to && current.isFocused)
          }
          className="z-20"
        >
          {pendingRange ? (
            <div className="w-72 rounded-xl border border-divider bg-row-hover p-3 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
              <CommentComposer
                id={`new-comment-${articleId}`}
                isPending={createComment.isPending}
                onSubmit={handleSubmitComment}
                onCancel={() => updatePendingRange(null)}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={handleStartComment}
              className="flex min-h-8 items-center gap-1.5 rounded-lg border border-divider bg-row-hover px-3 font-sans text-label text-text shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:border-accent"
            >
              <Icon name={IconName.COMMENT} size={14} strokeWidth={2} />
              {translateText(["addComment"])}
            </button>
          )}
        </BubbleMenu>
      )}

      {widgets.map((widget) => {
        const host = elements.get(widget.key);
        if (!host) return null;
        if (widget.kind === "THREAD") {
          return createPortal(
            <CommentThread
              commentId={widget.commentId}
              onClose={() => setOpenThread(null)}
            />,
            host,
            widget.key
          );
        }
        const count = messageCounts.get(widget.commentId);
        return (
          count &&
          createPortal(
            <CommentBubble
              messageCount={count}
              index={widget.index}
              isOpen={openThreadId === widget.commentId}
              onToggle={() =>
                setOpenThread(
                  openThreadId === widget.commentId ? null : widget.commentId
                )
              }
            />,
            host,
            widget.key
          )
        );
      })}
    </>
  );
};

export default ArticleComments;
