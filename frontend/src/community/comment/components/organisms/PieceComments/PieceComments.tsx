import { FC, useState } from "react";

import {
  useCreateComment,
  useGetComments
} from "~community/comment/api/CommentApi";
import CommentComposer from "~community/comment/components/molecules/CommentComposer/CommentComposer";
import CommentThread from "~community/comment/components/organisms/CommentThread/CommentThread";
import useApiErrorToast from "~community/common/hooks/useApiErrorToast";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  pieceId: number;
  projectId: number;
}

/** "Comment · N" on a piece: its open threads and a box for a new comment. */
const PieceComments: FC<Props> = ({ pieceId, projectId }) => {
  const translateText = useTranslator("commentModule", "piece");
  const showErrorToast = useApiErrorToast();
  const { data: list } = useGetComments(projectId);
  const [isOpen, setIsOpen] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const createComment = useCreateComment(
    () => setIsComposing(false),
    showErrorToast
  );

  if (!list) return null;

  const comments = list.comments.filter(
    (comment) => comment.pieceId === pieceId
  );

  const handleToggle = (): void => {
    setIsOpen(!isOpen);
    setIsComposing(!isOpen && comments.length === 0);
  };

  return (
    <section
      aria-label={translateText(["sectionLabel"])}
      className="flex flex-col gap-2"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="flex min-h-10 w-fit items-center rounded-[10px] border border-divider bg-transparent px-4 font-sans text-body text-text-soft hover:border-accent"
      >
        {translateText(["toggle"], { count: comments.length })}
      </button>
      {isOpen && (
        <>
          {comments.map((comment) => (
            <CommentThread
              key={comment.id}
              commentId={comment.id}
              onClose={() => setIsOpen(false)}
            />
          ))}
          {isComposing ? (
            <div className="max-w-[440px]">
              <CommentComposer
                id={`new-piece-comment-${pieceId}`}
                isPending={createComment.isPending}
                onSubmit={(body) => createComment.mutate({ pieceId, body })}
                onCancel={() => setIsComposing(false)}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsComposing(true)}
              className="w-fit border-none bg-transparent p-0 font-sans text-label text-accent-logo"
            >
              {translateText(["addComment"])}
            </button>
          )}
        </>
      )}
    </section>
  );
};

export default PieceComments;
