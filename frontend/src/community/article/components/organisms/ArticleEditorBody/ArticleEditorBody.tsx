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
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import FormattingToolbar from "~community/article/components/organisms/FormattingToolbar/FormattingToolbar";
import { ARTICLE_LINK_OPTIONS } from "~community/article/constants/articleConstants";
import useArticleAutosave from "~community/article/hooks/useArticleAutosave";
import { useArticleStore } from "~community/article/store/articleStore";
import { Article } from "~community/article/types/ArticleTypes";
import ArticleComments from "~community/comment/components/organisms/ArticleComments/ArticleComments";
import useCommentEditorSupport from "~community/comment/hooks/useCommentEditorSupport";
import useTranslator from "~community/common/hooks/useTranslator";
import ReadabilityHighlights from "~community/readability/extensions/ReadabilityHighlights";
import { useReadabilityStore } from "~community/readability/store/readabilityStore";

interface Props {
  article: Article;
  /** Mirrors the toolbar's comments toggle. */
  showComments: boolean;
}

/** Title + TipTap body. Created once per article, so autosave never resets it. */
const ArticleEditorBody: FC<Props> = ({ article, showComments }) => {
  const translateText = useTranslator("articleModule", "editor");
  const [title, setTitle] = useState(article.title);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const { scheduleSave } = useArticleAutosave(article.id);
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
    content: article.contentJson,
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
    <article className="mx-auto flex max-w-[680px] flex-col gap-3.5 pt-11 pr-[72px] pb-20 pl-8">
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
        className="resize-none overflow-hidden border-none bg-transparent p-0 font-serif text-display leading-[1.2] font-semibold text-text-strong outline-none placeholder:text-text-faint focus-visible:outline-none"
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
