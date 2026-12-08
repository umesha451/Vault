import { FC, useState } from "react";

import { DateTime } from "luxon";

import { useGetComments } from "~community/comment/api/CommentApi";
import {
  CommentListItem,
  CommentTarget
} from "~community/comment/types/CommentTypes";
import { formatCommentAge } from "~community/comment/utils/commentUtils";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  projectId: number;
  onShowInArticle: (comment: CommentListItem) => void;
  onOpenPiece: (comment: CommentListItem) => void;
}

/** Comments view: every open comment in the project, on article text and on pieces. */
const CommentsPanel: FC<Props> = ({
  projectId,
  onShowInArticle,
  onOpenPiece
}) => {
  const translateText = useTranslator("commentModule", "panel");
  const { data: list } = useGetComments(projectId);
  const [now] = useState(() => DateTime.now());

  if (!list) return null;

  return (
    <div className="flex min-h-0 flex-[1_1_0] flex-col gap-2.5 overflow-y-auto px-4 py-3.5 max-wide:flex-auto">
      {list.comments.length === 0 && (
        <p className="m-0 text-label text-text-faint">
          {translateText(["empty"])}
        </p>
      )}
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {list.comments.map((comment) => {
          const isArticle = comment.target === CommentTarget.ARTICLE;
          return (
            <li key={comment.id}>
              <button
                type="button"
                onClick={() =>
                  isArticle ? onShowInArticle(comment) : onOpenPiece(comment)
                }
                className="flex w-full flex-col gap-[5px] rounded-[10px] border border-border-strong bg-card px-3 py-2.5 text-left text-body text-text hover:border-accent"
              >
                <span className="flex items-center gap-1.5 text-caption text-text-muted">
                  <span className="sr-only">
                    {translateText([isArticle ? "onArticle" : "onPiece"])}
                  </span>
                  <span className="truncate">{comment.targetTitle}</span>
                  <span className="ml-auto flex-none">
                    {formatCommentAge(comment.createdAt, now)}
                  </span>
                </span>
                {comment.quote && (
                  <span className="border-l-2 border-quote-border pl-2 text-label text-text-muted italic">
                    {comment.quote}
                  </span>
                )}
                <span className="leading-normal text-text-soft">
                  {comment.body}
                </span>
                <span className="text-caption text-accent-logo">
                  {translateText([isArticle ? "showInArticle" : "openPiece"])}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="m-0 mt-1 text-label leading-normal text-text-faint">
        {translateText(["hint"])}
      </p>
    </div>
  );
};

export default CommentsPanel;
