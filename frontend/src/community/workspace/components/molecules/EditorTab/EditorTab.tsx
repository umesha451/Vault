import { FC, KeyboardEvent } from "react";

import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  /** Null while the tab's item loads: the tab stays blank rather than show a made-up title. */
  title: string | null;
  isActive: boolean;
  onActivate: () => void;
  onClose: () => void;
  /** Arrow keys / Delete, handled by the tab bar (WAI-ARIA tabs pattern). */
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  tabRef: (element: HTMLButtonElement | null) => void;
}

/**
 * One editor tab (title + close). ArticleTab and PieceTab supply the title. A tab list may
 * only contain tabs, so the ✕ is for the mouse; keyboard and screen-reader users close the
 * focused tab with Delete (announced via aria-keyshortcuts) or Alt+W.
 */
const EditorTab: FC<Props> = ({
  title,
  isActive,
  onActivate,
  onClose,
  onKeyDown,
  tabRef
}) => {
  const translateText = useTranslator("workspaceModule", "editor");

  return (
    <div
      className={[
        "flex h-9 flex-none items-center rounded-t-[9px]",
        isActive ? "bg-bg text-text-strong" : "text-text-muted hover:text-text"
      ].join(" ")}
    >
      <button
        type="button"
        ref={tabRef}
        role="tab"
        aria-selected={isActive}
        aria-keyshortcuts="Delete"
        tabIndex={isActive ? 0 : -1}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        className="h-9 max-w-[180px] truncate border-none bg-transparent pr-1.5 pl-3 text-label text-inherit"
      >
        {title}
      </button>
      <button
        type="button"
        onClick={onClose}
        tabIndex={-1}
        aria-hidden="true"
        title={translateText(["closeTab"])}
        className="flex h-9 w-7 items-center justify-center border-none bg-transparent text-inherit"
      >
        <Icon name={IconName.CLOSE} size={13} strokeWidth={2.2} />
      </button>
    </div>
  );
};

export default EditorTab;
