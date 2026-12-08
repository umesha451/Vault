import { FC, KeyboardEvent, useState } from "react";

import { MAX_COMMENT_LENGTH } from "~community/comment/constants/commentConstants";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  id: string;
  isPending: boolean;
  onSubmit: (body: string) => void;
  onCancel: () => void;
}

/** Text box for a new comment. Ctrl/Cmd+Enter submits, Escape cancels. */
const CommentComposer: FC<Props> = ({ id, isPending, onSubmit, onCancel }) => {
  const translateText = useTranslator("commentModule", "composer");
  const [body, setBody] = useState("");
  const trimmed = body.trim();

  const handleSubmit = (): void => {
    if (isPending || trimmed.length === 0) return;
    onSubmit(trimmed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      handleSubmit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {translateText(["label"])}
      </label>
      <textarea
        id={id}
        rows={3}
        autoFocus
        maxLength={MAX_COMMENT_LENGTH}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={translateText(["placeholder"])}
        className="resize-y rounded-lg border border-divider bg-bg px-2.5 py-2 font-sans text-label leading-normal text-text placeholder:text-text-faint"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending || trimmed.length === 0}
          className="min-h-8 rounded-lg border-none bg-primary px-3 font-sans text-label font-medium text-white disabled:opacity-60"
        >
          {translateText(["submit"])}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-8 rounded-lg border border-divider bg-transparent px-3 font-sans text-label text-text-soft"
        >
          {translateText(["cancel"])}
        </button>
      </div>
    </div>
  );
};

export default CommentComposer;
