import { FC, FormEvent, useEffect, useRef, useState } from "react";

import { DateTime } from "luxon";

import {
  useCreateCommentReply,
  useGetCommentThread
} from "~community/comment/api/CommentApi";
import { MAX_COMMENT_LENGTH } from "~community/comment/constants/commentConstants";
import useResolveWithUndo from "~community/comment/hooks/useResolveWithUndo";
import { formatCommentAge } from "~community/comment/utils/commentUtils";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";
import { useGetCurrentUser } from "~community/user/api/UserApi";

interface Props {
  commentId: number;
  onClose: () => void;
}

/** A comment thread card: quote, messages, reply box, Resolve and Close. */
const CommentThread: FC<Props> = ({ commentId, onClose }) => {
  const translateText = useTranslator("commentModule", "thread");
  const showErrorToast = useApiErrorToast();
  const { data: thread, isError } = useGetCommentThread(commentId);
  const { data: user } = useGetCurrentUser();
  const { resolve, isPending: isResolving } = useResolveWithUndo();
  const [reply, setReply] = useState("");
  const [now] = useState(() => DateTime.now());
  const cardRef = useRef<HTMLDivElement>(null);
  const replyId = `reply-${commentId}`;

  const createReply = useCreateCommentReply(() => setReply(""), showErrorToast);

  // Bring the thread into view when it opens (e.g. from "Show in article").
  useEffect(() => {
    const card = cardRef.current;
    if (card) card.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);

  const handleReply = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const body = reply.trim();
    if (createReply.isPending || body.length === 0) return;
    createReply.mutate({ commentId, body });
  };

  // Single-user for now: every author is the current user, shown as "You".
  const isMine = (authorId: number): boolean =>
    Boolean(user && user.id === authorId);

  const messages = thread
    ? [
        {
          id: `comment-${thread.id}`,
          authorId: thread.authorId,
          body: thread.body,
          createdAt: thread.createdAt
        },
        ...thread.replies.map((item) => ({ ...item, id: `reply-${item.id}` }))
      ]
    : [];

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={translateText(["label"])}
      className="relative my-3.5 flex max-w-[440px] flex-col gap-2.5 rounded-xl border border-bubble-border bg-row-hover p-3.5 font-sans text-body leading-normal text-text shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
    >
      {isError && (
        <p className="m-0 text-label text-text-muted">
          {translateText(["loadFailed"])}
        </p>
      )}
      {thread && thread.quote && (
        <div className="border-l-2 border-quote-border pl-2.5 text-label text-text-muted italic">
          {thread.quote}
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id}>
          <div className="text-caption text-text-muted">
            {isMine(message.authorId) && (
              <>
                <span className="font-semibold text-text">
                  {translateText(["you"])}
                </span>
                {" · "}
              </>
            )}
            {formatCommentAge(message.createdAt, now)}
          </div>
          <div className="whitespace-pre-line text-text-soft">
            {message.body}
          </div>
        </div>
      ))}
      {thread && (
        <form onSubmit={handleReply} className="flex flex-col gap-2.5">
          <label htmlFor={replyId} className="sr-only">
            {translateText(["reply"])}
          </label>
          <input
            id={replyId}
            type="text"
            autoComplete="off"
            maxLength={MAX_COMMENT_LENGTH}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder={translateText(["replyPlaceholder"])}
            className="min-h-9 rounded-lg border border-divider bg-bg px-2.5 text-label text-text placeholder:text-text-faint"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => resolve(commentId)}
              disabled={isResolving}
              className="min-h-8 rounded-lg border border-bubble-border bg-accent-bg px-3 text-label text-accent-text disabled:opacity-60"
            >
              {translateText(["resolve"])}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-8 rounded-lg border border-divider bg-transparent px-3 text-label text-text-soft"
            >
              {translateText(["close"])}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CommentThread;
