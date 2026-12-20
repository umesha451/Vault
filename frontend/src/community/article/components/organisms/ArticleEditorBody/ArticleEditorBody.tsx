import {
  ChangeEvent,
  FC,
  KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";

import { Placeholder } from "@tiptap/extensions";
import { EditorContent, JSONContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { DateTime } from "luxon";

import FormattingToolbar from "~community/article/components/organisms/FormattingToolbar/FormattingToolbar";
import { ARTICLE_LINK_OPTIONS } from "~community/article/constants/articleConstants";
import { DraftResolution } from "~community/article/enums/DraftResolution";
import useArticleAutosave from "~community/article/hooks/useArticleAutosave";
import { useArticleDraftStore } from "~community/article/store/articleDraftStore";
import { useArticleStore } from "~community/article/store/articleStore";
import { Article, ArticleDraft } from "~community/article/types/ArticleTypes";
import {
  getDraftChanges,
  resolveArticleDraft
} from "~community/article/utils/articleUtils";
import ArticleComments from "~community/comment/components/organisms/ArticleComments/ArticleComments";
import useCommentEditorSupport from "~community/comment/hooks/useCommentEditorSupport";
import { ToastType } from "~community/common/enums/ToastType";
import useToast from "~community/common/hooks/useToast";
import useTranslator from "~community/common/hooks/useTranslator";
import ReadabilityHighlights from "~community/readability/extensions/ReadabilityHighlights";
import { useReadabilityStore } from "~community/readability/store/readabilityStore";

interface DraftRecovery {
  resolution: DraftResolution;
  draft: ArticleDraft | null;
  initialTitle: string;
  initialContent: JSONContent | null;
}

interface Props {
  article: Article;
  /** Mirrors the toolbar's comments toggle. */
  showComments: boolean;
}

/** Title + TipTap body. Created once per article, so autosave never resets it. */
const ArticleEditorBody: FC<Props> = ({ article, showComments }) => {
  const translateText = useTranslator("articleModule", "editor");
  const draftText = useTranslator("articleModule", "draft");
  const { setToastMessage } = useToast();
  /** Decides once, when the article opens, whether a local draft goes back in. */
  const getDraftRecovery = (): DraftRecovery => {
    const stored =
      useArticleDraftStore.getState().draftsByArticleId[article.id];
    const draft = stored ? stored : null;
    const resolution = resolveArticleDraft(article, draft);
    const isRestored = draft !== null && resolution === DraftResolution.RESTORE;
    return {
      resolution,
      draft,
      initialTitle:
        isRestored && typeof draft.title === "string"
          ? draft.title
          : article.title,
      initialContent:
        isRestored && draft.contentJson
          ? draft.contentJson
          : article.contentJson
    };
  };
  const [recovery] = useState(getDraftRecovery);
  const [title, setTitle] = useState(recovery.initialTitle);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const { scheduleSave } = useArticleAutosave(article.id, article.updatedAt);
  const removeDraft = useArticleDraftStore((state) => state.removeDraft);
  const hasRecoveredRef = useRef(false);
  const setReadabilityReport = useReadabilityStore(
    (state) => state.setReadabilityReport
  );
  const pendingInsert = useArticleStore(
    (state) => state.pendingInsertByArticleId[article.id]
  );
  const clearInsert = useArticleStore((state) => state.clearInsert);
  const commentSupport = useCommentEditorSupport();
  const isNewArticle = article.title.length === 0 && !article.contentJson;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: ARTICLE_LINK_OPTIONS }),
      Placeholder.configure({
        placeholder: translateText(["bodyPlaceholder"])
      }),
      ...commentSupport.extensions,
      ReadabilityHighlights.configure({
        onReport: (report) => setReadabilityReport(article.id, report)
      })
    ],
    content: recovery.initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": translateText(["bodyLabel"]),
        class: "article-body"
      }
    },
    onUpdate: ({ editor: updated }) =>
      scheduleSave({ contentJson: updated.getJSON() })
  });

  // Apply content queued for this article (e.g. "Insert into article" from an Inspo piece).
  // insertContent triggers onUpdate, so autosave picks it up.
  useEffect(() => {
    if (!editor || !pendingInsert) return;
    editor.chain().focus("end").insertContent(pendingInsert).run();
    clearInsert(article.id);
  }, [editor, pendingInsert, clearInsert, article.id]);

  // Put the editor back to a given title and body and save it.
  const applyVersion = (
    nextTitle: string,
    content: JSONContent | null
  ): void => {
    if (!editor) return;
    setTitle(nextTitle);
    if (content) editor.commands.setContent(content, { emitUpdate: false });
    else editor.commands.clearContent(false);
    scheduleSave({ title: nextTitle, contentJson: editor.getJSON() });
  };

  // A draft from an earlier visit: save what was restored, or offer it when the article
  // changed elsewhere since. Runs once, when the editor is ready.
  useEffect(() => {
    const { resolution, draft } = recovery;
    if (!editor || !draft || hasRecoveredRef.current) return;
    hasRecoveredRef.current = true;
    const changedAt = DateTime.fromISO(draft.changedAt);
    const relative = changedAt.toRelative();
    const time = relative
      ? relative
      : changedAt.toLocaleString(DateTime.DATETIME_SHORT);
    if (resolution === DraftResolution.NONE) {
      removeDraft(article.id);
      return;
    }
    if (resolution === DraftResolution.RESTORE) {
      scheduleSave(getDraftChanges(draft));
      setToastMessage({
        toastType: ToastType.INFO,
        title: draftText(["restoredTitle"]),
        description: draftText(["restoredDescription"], { time }),
        actionLabel: draftText(["discard"]),
        onAction: () => applyVersion(article.title, article.contentJson)
      });
      return;
    }
    // CONFLICT: the saved version wins unless the writer asks for the draft. The draft is
    // dropped now so later typing does not merge into it.
    removeDraft(article.id);
    setToastMessage({
      toastType: ToastType.INFO,
      title: draftText(["conflictTitle"], { time }),
      description: draftText(["conflictDescription"]),
      actionLabel: draftText(["restore"]),
      onAction: () =>
        applyVersion(
          typeof draft.title === "string" ? draft.title : article.title,
          draft.contentJson ? draft.contentJson : article.contentJson
        )
    });
    // Runs once per editor; the toast actions read the values of this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // Grow the title field with its text.
  useLayoutEffect(() => {
    const field = titleRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }, [title]);

  const handleTitleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    const value = event.target.value.replace(/\n/g, " ");
    setTitle(value);
    scheduleSave({ title: value });
  };

  const handleTitleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ): void => {
    if (event.key === "Enter" && editor) {
      event.preventDefault();
      // Focus synchronously (commands.focus waits a frame), so the next keystroke
      // already lands in the body.
      editor.view.focus();
      editor.commands.setTextSelection(1);
    }
  };

  return (
    <article
      data-font={article.font}
      className="group/article mx-auto flex max-w-[680px] flex-col gap-3.5 pt-11 pr-[72px] pb-20 pl-8"
    >
      <label htmlFor={`article-title-${article.id}`} className="sr-only">
        {translateText(["titleLabel"])}
      </label>
      <textarea
        id={`article-title-${article.id}`}
        ref={titleRef}
        rows={1}
        value={title}
        autoFocus={isNewArticle}
        onChange={handleTitleChange}
        onKeyDown={handleTitleKeyDown}
        placeholder={translateText(["titlePlaceholder"])}
        className="resize-none overflow-hidden border-none bg-transparent p-0 font-serif text-display group-data-[font=SANS]/article:font-sans leading-[1.2] font-semibold text-text-strong outline-none placeholder:text-text-faint focus-visible:outline-none"
      />
      <EditorContent editor={editor} />
      {editor && <FormattingToolbar editor={editor} />}
      <ArticleComments
        editor={editor}
        articleId={article.id}
        projectId={article.projectId}
        isVisible={showComments}
        elements={commentSupport.elements}
      />
    </article>
  );
};

export default ArticleEditorBody;
