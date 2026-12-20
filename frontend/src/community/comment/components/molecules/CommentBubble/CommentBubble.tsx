import { FC } from "react";

import { BUBBLE_STACK_GAP_PX } from "~community/comment/constants/commentConstants";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  /** Messages in the thread: the comment and its replies. */
  messageCount: number;
  /** Position among the bubbles of the same paragraph. */
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}

/** Speech bubble beside a commented paragraph, with the message count. */
const CommentBubble: FC<Props> = ({
  messageCount,
  index,
  isOpen,
  onToggle
}) => {
  const translateText = useTranslator("commentModule", "bubble");

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label={translateText(["label"], { count: messageCount })}
      style={{ marginTop: index * BUBBLE_STACK_GAP_PX }}
      className={[
        "flex h-7 items-center gap-1 rounded-full border px-2 font-sans text-caption",
        isOpen
          ? "border-primary bg-primary text-white"
          : "border-bubble-border bg-bubble-bg text-accent-text hover:border-accent"
      ].join(" ")}
    >
      <Icon name={IconName.COMMENT} size={13} strokeWidth={2} />
      {messageCount}
    </button>
  );
};

export default CommentBubble;
