import {
  FC,
  FormEvent,
  MouseEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState
} from "react";

import { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";

import { toSafeLinkHref } from "~community/article/utils/articleUtils";
import Icon from "~community/common/components/atoms/Icon/Icon";
import { IconName } from "~community/common/enums/IconName";
import useTranslator from "~community/common/hooks/useTranslator";

interface Props {
  editor: Editor;
}

type MarkState = {
  isHeading: boolean;
  isBold: boolean;
  isItalic: boolean;
  isLink: boolean;
  isBulletList: boolean;
  isOrderedList: boolean;
  isQuote: boolean;
};

interface FormatButton {
  /** Also the i18n key of its label and `<key>Hint` tooltip. */
  key: string;
  icon: IconName;
  activeWhen: keyof MarkState;
}

/** Toolbar order, as in the PRD: heading, bold, italic, link, lists, quote. */
const FORMAT_BUTTONS: FormatButton[] = [
  { key: "heading", icon: IconName.HEADING, activeWhen: "isHeading" },
  { key: "bold", icon: IconName.BOLD, activeWhen: "isBold" },
  { key: "italic", icon: IconName.ITALIC, activeWhen: "isItalic" },
  { key: "link", icon: IconName.LINK, activeWhen: "isLink" },
  {
    key: "bulletList",
    icon: IconName.LIST_BULLETED,
    activeWhen: "isBulletList"
  },
  {
    key: "orderedList",
    icon: IconName.LIST_NUMBERED,
    activeWhen: "isOrderedList"
  },
  { key: "quote", icon: IconName.QUOTE, activeWhen: "isQuote" }
];

const BUTTON_CLASS =
  "flex size-8 items-center justify-center rounded-md border-none bg-transparent text-text-soft hover:bg-accent-bg hover:text-text-strong aria-pressed:bg-accent-bg aria-pressed:text-accent-text";

const FIELD_CLASS =
  "min-h-8 min-w-0 flex-1 rounded-md border border-divider bg-bg px-2 font-sans text-label text-text placeholder:text-text-faint";

/**
 * Formatting for selected text: heading, bold, italic, link, lists and quote.
 * Ctrl/⌘+K adds or edits a link; Alt+F10 moves focus into the toolbar, arrow keys move
 * between buttons and Escape returns to the text (WAI-ARIA toolbar pattern).
 */
const FormattingToolbar: FC<Props> = ({ editor }) => {
  const translateText = useTranslator("articleModule", "toolbar");
  const toolbarRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const [isEditingLink, setIsEditingLink] = useState(false);
  // BubbleMenu registers shouldShow once, so it reads the link form state from a ref.
  const isEditingLinkRef = useRef(false);
  const [linkValue, setLinkValue] = useState("");
  const [hasLinkError, setHasLinkError] = useState(false);

  const marks = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const href: unknown = current.getAttributes("link").href;
      return {
        isHeading: current.isActive("heading", { level: 2 }),
        isBold: current.isActive("bold"),
        isItalic: current.isActive("italic"),
        isLink: current.isActive("link"),
        isBulletList: current.isActive("bulletList"),
        isOrderedList: current.isActive("orderedList"),
        isQuote: current.isActive("blockquote"),
        href: typeof href === "string" ? href : ""
      };
    }
  });

  const setLinkEditing = (isOpen: boolean): void => {
    isEditingLinkRef.current = isOpen;
    setIsEditingLink(isOpen);
    setHasLinkError(false);
  };

  const openLinkEditor = (): void => {
    const { selection } = editor.state;
    if (selection.empty) {
      // A caret inside a link edits that link; elsewhere there is no text to link.
      if (!editor.isActive("link")) return;
      editor.commands.extendMarkRange("link");
    }
    const href: unknown = editor.getAttributes("link").href;
    setLinkValue(typeof href === "string" ? href : "");
    setLinkEditing(true);
  };

  const closeLinkEditor = (): void => {
    setLinkEditing(false);
    // Synchronous, so focus is back in the text before the next key (commands.focus waits a frame).
    editor.view.focus();
  };

  // Shortcuts typed in the text: Ctrl/⌘+K for links, Alt+F10 to reach the toolbar.
  const onLinkShortcut = useEffectEvent(openLinkEditor);
  useEffect(() => {
    const surface = editor.view.dom;
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isLinkShortcut =
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k";
      if (isLinkShortcut) {
        event.preventDefault();
        onLinkShortcut();
        return;
      }
      if (
        event.altKey &&
        event.key === "F10" &&
        !editor.state.selection.empty
      ) {
        event.preventDefault();
        const first = buttonRefs.current[0];
        if (first) first.focus();
        setFocusIndex(0);
      }
    };
    surface.addEventListener("keydown", handleKeyDown);
    return () => surface.removeEventListener("keydown", handleKeyDown);
  }, [editor]);

  const runFormat = (key: string): void => {
    const commands: Record<string, () => void> = {
      heading: () => editor.chain().toggleHeading({ level: 2 }).run(),
      bold: () => editor.chain().toggleBold().run(),
      italic: () => editor.chain().toggleItalic().run(),
      link: openLinkEditor,
      bulletList: () => editor.chain().toggleBulletList().run(),
      orderedList: () => editor.chain().toggleOrderedList().run(),
      quote: () => editor.chain().toggleBlockquote().run()
    };
    commands[key]();
  };

  const moveFocus = (index: number): void => {
    const next = (index + FORMAT_BUTTONS.length) % FORMAT_BUTTONS.length;
    setFocusIndex(next);
    const button = buttonRefs.current[next];
    if (button) button.focus();
  };

  const handleToolbarKeyDown = (event: ReactKeyboardEvent): void => {
    if (isEditingLink) return;
    const moves: Record<string, number> = {
      ArrowRight: focusIndex + 1,
      ArrowLeft: focusIndex - 1,
      Home: 0,
      End: FORMAT_BUTTONS.length - 1
    };
    if (event.key in moves) {
      event.preventDefault();
      moveFocus(moves[event.key]);
    }
    if (event.key === "Escape") {
      event.preventDefault();
      editor.view.focus();
    }
  };

  // Keep the text selected while clicking a button (Safari never focuses buttons on click).
  const keepSelection = (event: MouseEvent): void => event.preventDefault();

  const handleLinkSubmit = (event: FormEvent): void => {
    event.preventDefault();
    if (linkValue.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkEditing(false);
      return;
    }
    const href = toSafeLinkHref(linkValue);
    if (!href) {
      setHasLinkError(true);
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    setLinkEditing(false);
  };

  const handleRemoveLink = (): void => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkEditing(false);
  };

  const handleLinkKeyDown = (event: ReactKeyboardEvent): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeLinkEditor();
    }
  };

  const currentHref = marks ? marks.href : "";

  return (
    <BubbleMenu
      editor={editor}
      pluginKey="formattingToolbar"
      options={{ placement: "top" }}
      shouldShow={({ editor: current, from, to }) => {
        const toolbar = toolbarRef.current;
        const hasToolbarFocus = Boolean(
          toolbar && toolbar.contains(document.activeElement)
        );
        return (
          isEditingLinkRef.current ||
          hasToolbarFocus ||
          (from !== to && current.isFocused)
        );
      }}
      className="z-30"
    >
      <div
        ref={toolbarRef}
        className="rounded-xl border border-divider bg-row-hover p-1 font-sans shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
      >
        {isEditingLink ? (
          <form
            onSubmit={handleLinkSubmit}
            onKeyDown={handleLinkKeyDown}
            noValidate
            className="flex w-[min(340px,calc(100vw-32px))] flex-col gap-1.5 p-1"
          >
            <div className="flex items-center gap-1.5">
              <label htmlFor="formatting-link-url" className="sr-only">
                {translateText(["linkLabel"])}
              </label>
              <input
                id="formatting-link-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                autoFocus
                placeholder={translateText(["linkPlaceholder"])}
                value={linkValue}
                onChange={(event) => {
                  setLinkValue(event.target.value);
                  setHasLinkError(false);
                }}
                aria-invalid={hasLinkError}
                aria-describedby={
                  hasLinkError
                    ? "formatting-link-error"
                    : "formatting-link-hint"
                }
                className={FIELD_CLASS}
              />
              <button
                type="submit"
                className="min-h-8 rounded-md border-none bg-primary px-3 text-label font-medium text-white"
              >
                {translateText(["linkApply"])}
              </button>
            </div>
            {hasLinkError ? (
              <p
                id="formatting-link-error"
                role="alert"
                className="m-0 text-caption text-danger"
              >
                {translateText(["linkInvalid"])}
              </p>
            ) : (
              <p
                id="formatting-link-hint"
                className="m-0 text-caption text-text-faint"
              >
                {translateText(["linkHint"])}
              </p>
            )}
            <div className="flex items-center gap-3 text-caption">
              {currentHref && (
                <>
                  <a
                    href={currentHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-text"
                  >
                    {translateText(["linkOpen"])} ↗
                    <span className="sr-only">
                      {translateText(["opensInNewTab"])}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleRemoveLink}
                    className="border-none bg-transparent p-0 text-caption text-text-soft hover:text-text-strong"
                  >
                    {translateText(["linkRemove"])}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={closeLinkEditor}
                className="ml-auto border-none bg-transparent p-0 text-caption text-text-soft hover:text-text-strong"
              >
                {translateText(["linkCancel"])}
              </button>
            </div>
          </form>
        ) : (
          <div
            role="toolbar"
            aria-label={translateText(["label"])}
            aria-orientation="horizontal"
            onKeyDown={handleToolbarKeyDown}
            className="flex items-center gap-0.5"
          >
            {FORMAT_BUTTONS.map((button, index) => (
              <button
                key={button.key}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                type="button"
                tabIndex={index === focusIndex ? 0 : -1}
                aria-label={translateText([button.key])}
                aria-pressed={Boolean(marks && marks[button.activeWhen])}
                title={translateText([`${button.key}Hint`])}
                onMouseDown={keepSelection}
                onFocus={() => setFocusIndex(index)}
                onClick={() => runFormat(button.key)}
                className={BUTTON_CLASS}
              >
                <Icon name={button.icon} size={16} strokeWidth={2} />
              </button>
            ))}
          </div>
        )}
      </div>
    </BubbleMenu>
  );
};

export default FormattingToolbar;
